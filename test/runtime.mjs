// Run separately after a local build, outside any enclosing sandbox.
// These probes carry no account credentials and never request profile data.
import assert from 'node:assert/strict';
import { lookup } from 'node:dns/promises';
import { createRequire } from 'node:module';
import { connect } from 'node:net';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { isolate } from '../dist/isolate.js';

function socket(host, port) {
  return new Promise((resolve, reject) => {
    const s = connect({ host, port, timeout: 8000 });
    s.once('connect', () => {
      s.destroy();
      resolve();
    });
    s.once('error', reject);
    s.once('timeout', () => {
      s.destroy();
      reject(Error('TIMEOUT'));
    });
  });
}

if (!process.argv.includes('--child')) {
  const native = createRequire(import.meta.url)('../dist/runtime.node');
  assert.throws(() => native.item('synthetic', 'unknown'), /KEYCHAIN_UNAVAILABLE/);
  assert.throws(() => native.item('synthetic', 'password', 'invalid'), /KEYCHAIN_UNAVAILABLE/);
  assert.throws(() => native.item('synthetic', 'refresh', ''), /KEYCHAIN_UNAVAILABLE/);
  const clean = { PATH: '/usr/bin:/bin' };
  const startup = spawnSync(process.execPath, [fileURLToPath(new URL('../dist/index.js', import.meta.url))], {
    env: clean,
    encoding: 'utf8',
    timeout: 10000,
    input:
      JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        method: 'initialize',
        params: {
          protocolVersion: '2025-06-18',
          capabilities: {},
          clientInfo: { name: 'probe', version: '1' },
        },
      }) + '\n',
  });
  assert.equal(startup.status, 0, startup.stderr);
  assert.match(startup.stdout, /yazio-mcp/);
  console.log('Local MCP initialized with system PATH');
  const failure = spawnSync(process.execPath, [fileURLToPath(new URL('../dist/index.js', import.meta.url))], {
    env: { ...clean, YAZIO_ACCOUNT: 'canary@example.invalid', YAZIO_PASSWORD: 'canary-password' },
    encoding: 'utf8',
    timeout: 10000,
  });
  assert.equal(failure.status, 1);
  assert.equal(failure.stderr.trim(), 'STARTUP_FAILED');
  assert.doesNotMatch(failure.stdout + failure.stderr, /canary/);
  const child = spawnSync(process.execPath, [fileURLToPath(import.meta.url), '--child'], {
    env: clean,
    stdio: 'inherit',
    timeout: 90000,
  });
  await socket('registry.npmjs.org', 443);
  console.log('Independent Node process can still connect');
  assert.equal(child.status, 0);
} else {
  const addresses = new Map();
  for (const host of ['registry.npmjs.org', 'www.yazio.com', 'yzapi.yazio.com']) {
    addresses.set(host, (await lookup(host, { family: 4 })).address);
  }
  const transport = isolate();
  for (const [host, port] of [
    ['registry.npmjs.org', 443],
    ['www.yazio.com', 443],
    ['1.1.1.1', 443],
    ['yzapi.yazio.com', 8443],
    ['127.0.0.1', 80],
    ['yzapi.yazio.com', 443],
  ]) {
    await assert.rejects(socket(addresses.get(host) ?? host, port), (e) => ['EPERM', 'EACCES'].includes(e.code));
    console.log('Socket blocked', host, port);
  }
  const options = { method: 'GET', headers: {}, redirect: 'error' };
  for (const origin of [
    'https://registry.npmjs.org',
    'https://www.yazio.com',
    'https://1.1.1.1',
    'https://yzapi.yazio.com:8443',
    'http://yzapi.yazio.com',
    'https://yzapi.yazio.com@example.org',
  ]) {
    await assert.rejects(transport(origin + '/v15/user/goals', options), /TRANSPORT_FAILED/);
  }
  for (const path of ['oauth/token', 'user/goals']) {
    const response = await transport(
      'https://yzapi.yazio.com/v15/' + path,
      path === 'oauth/token' ? { ...options, method: 'POST', body: '{}' } : options
    );
    console.log('HTTPS reachable', path, response.status);
    assert.ok(response.status >= 200 && response.status < 500);
  }
}
