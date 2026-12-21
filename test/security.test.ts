import { test } from 'node:test';
import assert from 'node:assert/strict';
import { InMemoryTransport } from '@modelcontextprotocol/server';
import { YazioApi } from '../src/api/index.js';
import { createServer, type AccessPolicy } from '../src/server.js';
import { project } from '../src/output.js';

const login = { username: 'canary@example.invalid', password: 'canary-password' };
const token = (n = 1) =>
  Response.json({
    token_type: 'bearer',
    access_token: 'canary-access-' + n,
    refresh_token: 'canary-refresh-' + n,
    expires_in: 3600,
  });
const goals = {
  'energy.energy': 2000,
  'nutrient.protein': 100,
  'nutrient.fat': 50,
  'nutrient.carb': 200,
  'activity.step': 8000,
  'bodyvalue.weight': 70,
  water: 2000,
};
const date = '2026-01-02';
const secrets = {
  uuid: 'canary-uuid',
  siwa_user_id: 'canary-siwa',
  stripe_customer_id: 'canary-stripe',
  user_token: 'canary-user',
  cookie: 'canary-cookie',
  authorization: 'Bearer canary-auth',
  client_secret: 'canary-client',
};

function store() {
  let saved: string | undefined;
  let passwords = 0;
  return {
    readRefresh: () => saved,
    saveRefresh(value: string) {
      saved = value;
    },
    login() {
      passwords++;
      return login;
    },
    count: () => passwords,
  };
}

test('restart uses the last rotation, and only invalid_grant allows password fallback', async () => {
  const keychain = store();
  const grants: any[] = [];
  const start = () =>
    new YazioApi(keychain, {
      fetch: async (_, init) => {
        grants.push(JSON.parse(String(init?.body)));
        return grants.length === 3 ? Response.json({ error: 'invalid_grant' }, { status: 400 }) : token(grants.length);
      },
    });
  await start().http.authenticate();
  assert.equal(keychain.readRefresh(), 'canary-refresh-1');
  await start().http.authenticate();
  assert.equal(keychain.count(), 1);
  await start().http.authenticate();
  assert.equal(keychain.count(), 2);
  assert.deepEqual(
    grants.map((g) => g.refresh_token ?? g.grant_type),
    ['password', 'canary-refresh-1', 'canary-refresh-2', 'password']
  );
  assert.equal(keychain.readRefresh(), 'canary-refresh-4');
});

test('locked Keychain, denied writes, temporary failures and malformed grants fail closed', async () => {
  for (const field of ['readRefresh', 'saveRefresh', 'login']) {
    const keychain = store();
    const api = new YazioApi(
      {
        ...keychain,
        [field]() {
          throw Error('LOCKED');
        },
      },
      { fetch: async () => token() }
    );
    await assert.rejects(api.http.authenticate(), /LOCKED/);
    await assert.rejects(api.http.authenticate(), /LOCKED/);
    assert.equal(keychain.readRefresh(), undefined);
  }
  for (const fetch of [
    async () => {
      throw Error('offline');
    },
    async () => Response.json({}, { status: 401 }),
    async () => Response.json({ error: 'invalid_grant' }, { status: 503 }),
    async () => Response.json({}),
  ]) {
    const keychain = store();
    keychain.saveRefresh('previous');
    await assert.rejects(new YazioApi(keychain, { fetch }).http.authenticate());
    assert.equal(keychain.count(), 0);
    assert.equal(keychain.readRefresh(), 'previous');
  }
});

test('OAuth and API requests stop at redirects', async () => {
  for (const oauth of [true, false]) {
    let calls = 0;
    const api = new YazioApi(login, {
      fetch: async (_, init) => {
        calls++;
        assert.equal(init?.redirect, 'error');
        if (!oauth && calls === 1) return token();
        return Response.redirect('https://example.invalid/', 307);
      },
    });
    await assert.rejects(api.getGoals(), /HTTP_FAILED/);
    assert.equal(calls, oauth ? 1 : 2);
  }
});

test('startup and normalized profile paths never authenticate or dispatch, authorized reads refresh', async () => {
  let reads = 0;
  const paths: string[] = [];
  const api = new YazioApi(
    {
      ...store(),
      readRefresh() {
        reads++;
        return undefined;
      },
    },
    {
      fetch: async (url) => {
        const path = new URL(String(url)).pathname;
        paths.push(path);
        if (path.endsWith('/oauth/token')) return token(reads);
        if (paths.length === 2) return new Response(null, { status: 401 });
        if (path.endsWith('/feeling')) return Response.json({ note: null, tags: [] });
        if (path.endsWith('/goals')) return Response.json(goals);
        if (path.endsWith('/weight')) return Response.json([]);
        throw Error('Unexpected request');
      },
    }
  );
  const server = createServer(api);
  for (const method of ['GET', 'PATCH', 'DELETE', 'POST', 'PUT', 'HEAD']) {
    for (const path of ['/user', '/user/?x=1', '/v16/user', '/../v17/user/', '/%75ser', '/user/goals/..', '//user//']) {
      await assert.rejects(api.http.request(method, path, { version: 'v22' }), /PROFILE_DENIED/);
    }
  }
  assert.equal(reads, 0);
  assert.deepEqual(paths, []);
  await api.getFeeling(date);
  await api.getGoals(date);
  await api.getWeightHistory(date);
  assert.deepEqual(paths, [
    '/v15/oauth/token',
    '/v15/user/feeling',
    '/v15/oauth/token',
    '/v15/user/feeling',
    '/v15/user/goals',
    '/v15/user/bodyvalues/weight',
  ]);
  await server.close();
});

async function session(policy: AccessPolicy = {}) {
  const routes: string[] = [];
  let body: unknown = { note: 'Lunch', tags: [], nested: [secrets] };
  const api = new YazioApi(login, {
    fetch: async (url, init) => {
      if (String(url).endsWith('/oauth/token')) return token();
      routes.push(String(url));
      if (init?.method !== 'GET') return new Response(null, { status: 204 });
      if (body instanceof Error) throw body;
      return body instanceof Response ? body : Response.json(body);
    },
  });
  const server = createServer(api, policy);
  const [client, transport] = InMemoryTransport.createLinkedPair();
  const output: unknown[] = [];
  await server.connect(transport);
  await client.start();
  let id = 0;
  function request(method: string, params = {}) {
    return new Promise<any>((resolve, reject) => {
      const current = ++id;
      client.onmessage = (message: any) => {
        output.push(message);
        if (message.id === current) resolve(message);
      };
      client.send({ jsonrpc: '2.0', id: current, method, params } as any).catch(reject);
    });
  }
  await request('initialize', {
    protocolVersion: '2025-06-18',
    capabilities: {},
    clientInfo: { name: 'probe', version: '1' },
  });
  await client.send({ jsonrpc: '2.0', method: 'notifications/initialized' } as any);
  const call = (name: string, args = { date } as Record<string, unknown>) =>
    request('tools/call', { name, arguments: args });
  return {
    request,
    call,
    routes,
    output,
    api,
    close: () => server.close(),
    respond(value: unknown) {
      body = value;
    },
  };
}

test('default grant, fresh approval, and fail-closed mutations', async () => {
  const s = await session();
  const tools = (await s.request('tools/list')).result.tools.map((t: any) => t.name);
  for (const name of ['get_user_note', 'add_user_weight', 'update_user_recipe', 'delete_user_weight'])
    assert.ok(tools.includes(name));
  assert.ok(!tools.includes('get_user'));
  assert.deepEqual((await s.call('get_user_note')).result.structuredContent, { note: 'Lunch', tags: [] });
  const args = { id: '00000000-0000-4000-8000-000000000001' };
  assert.equal((await s.call('delete_user_weight', { ...args, approved: true })).result.isError, true);
  assert.equal(s.routes.length, 1);
  await s.close();
  let confirmations = 0;
  const trusted = await session({ confirm: async () => ++confirmations === 1 });
  assert.deepEqual((await trusted.call('delete_user_weight', args)).result.structuredContent, { ok: true });
  assert.equal((await trusted.call('delete_user_weight', args)).result.isError, true);
  assert.equal(confirmations, 2);
  assert.equal(trusted.routes.length, 1);
  await trusted.close();
});

test('allowlists cover discovery, resources and prompt dependencies', async () => {
  for (const enabledTools of [[], ['get_user_note'], ['get_user_settings', 'add_user_consumed_item']]) {
    const s = await session({ enabledTools });
    assert.deepEqual(
      (await s.request('tools/list')).result.tools.map((t: any) => t.name).sort(),
      [...enabledTools].sort()
    );
    await s.request('resources/list');
    await s.request('prompts/list');
    assert.doesNotMatch(JSON.stringify(s.output), /yazio:\/\/user\/(goals|profile)|add_food_item/);
    await s.call('get_user_goals');
    await s.request('resources/read', { uri: 'yazio://user/goals' });
    await s.request('prompts/get', { name: 'add_food_item' });
    assert.deepEqual(s.routes, []);
    assert.doesNotMatch(JSON.stringify(s.output), /energy\.energy|canary/);
    await s.close();
  }
});

test('projected data, malformed input, SDK errors, resources, prompts and logs exclude secrets', async (t) => {
  const logs: unknown[] = [];
  for (const key of ['error', 'warn', 'log'] as const)
    t.mock.method(console, key, (...args: unknown[]) => logs.push(args));
  const s = await session();
  assert.throws(() => project('missing', {}, s.api), /NO_SCHEMA/);
  for (const method of ['tools/list', 'resources/list', 'prompts/list']) await s.request(method);
  for (const name of ['add_food_item', 'remove_food_item', 'add_water_intake', 'canary-uuid'])
    await s.request('prompts/get', { name });
  await s.call('canary-uuid');
  await s.request('resources/read', { uri: 'yazio://user/canary-uuid' });
  s.respond({ ...goals, extra: [secrets] });
  const result = (await s.call('get_user_goals')).result;
  assert.deepEqual(result.structuredContent, goals);
  assert.deepEqual(JSON.parse(result.content[0].text), goals);
  const resource = await s.request('resources/read', { uri: 'yazio://user/goals' });
  assert.deepEqual(JSON.parse(resource.result.contents[0].text), goals);
  for (const value of [
    ...Object.values(secrets),
    login.username,
    login.password,
    'canary-access-1',
    'canary-refresh-1',
  ]) {
    s.respond({ note: 'prose ' + value, tags: [], unknown: [secrets] });
    assert.equal((await s.call('get_user_note')).result.isError, true);
    s.respond({ note: 'ok', tags: [value] });
    assert.equal((await s.call('get_user_note')).result.isError, true);
  }
  for (const value of [
    { note: secrets, tags: [] },
    new Error('canary-uuid'),
    new Response('canary-uuid'),
    Response.json(secrets, { status: 500 }),
  ]) {
    s.respond(value);
    assert.equal((await s.call('get_user_note')).result.isError, true);
  }
  s.respond({ restriction: 'canary-user' });
  assert.ok((await s.request('resources/read', { uri: 'yazio://user/dietary-preferences' })).error);
  assert.doesNotMatch(JSON.stringify([s.output, logs]), /canary/i);
  await s.close();
});

test('one trusted approval cannot replay a failed mutation after a 401', async () => {
  let writes = 0;
  const api = new YazioApi(login, {
    fetch: async (url) => {
      if (String(url).endsWith('/oauth/token')) return token();
      writes++;
      return new Response(null, { status: 401 });
    },
  });
  const server = createServer(api);
  await assert.rejects(api.deleteBodyValues(['synthetic']), /HTTP_FAILED/);
  assert.equal(writes, 1);
  await server.close();
});

test('nested fields are projected and totals cannot inherit extra nutrients or entries', async () => {
  const s = await session();
  const day = { date, energy: 1500, carb: 140, protein: 75, fat: 45 };
  s.respond([{ ...day, energy_goal: 2000, 'nutrient.sugar': 10, entries: [secrets], note: 'canary-password' }]);
  const totals = await s.call('get_user_daily_nutrients', { start: date, end: date });
  assert.deepEqual(totals.result.structuredContent, { days: [day] });
  const meal = {
    id: 'm1',
    name: 'Snack',
    recipe_portions: [],
    products: [],
    simple_products: [{ name: 'Apple', nutrients: { 'energy.energy': 80, extra: 99 }, nested: [secrets] }],
  };
  s.respond([meal]);
  const meals = await s.call('get_user_meals', {});
  assert.deepEqual(meals.result.structuredContent.meals[0].simple_products, [
    { name: 'Apple', nutrients: { 'energy.energy': 80 } },
  ]);
  assert.doesNotMatch(JSON.stringify(s.output), /canary/);
  await s.close();
});
