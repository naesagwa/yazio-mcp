import { fork } from 'node:child_process';
import { createRequire } from 'node:module';

export interface Reply {
  id: number;
  status?: number;
  body?: string;
}

export function isolate(): typeof fetch {
  if (process.platform !== 'darwin') throw Error('SANDBOX_UNAVAILABLE');
  const native = createRequire(import.meta.url)('./runtime.node');
  const broker = fork(new URL('./broker.js', import.meta.url), [], {
    stdio: ['ignore', 'ignore', 'ignore', 'ipc'],
    execArgv: [],
    env: {},
  });
  const pending = new Map<number, (reply: Reply) => void>();
  let next = 0;
  const close = () => {
    for (const [id, resolve] of pending) resolve({ id });
    pending.clear();
  };
  broker.on('exit', close);
  broker.on('error', close);
  broker.on('message', (reply: Reply) => {
    pending.get(reply.id)?.(reply);
    pending.delete(reply.id);
    if (!pending.size) broker.channel?.unref();
  });
  broker.unref();
  broker.channel?.unref();
  native.isolate();

  return (async (input, init) => {
    if (!broker.connected || init?.redirect !== 'error') throw Error('TRANSPORT_FAILED');
    const id = ++next;
    broker.channel?.ref();
    const reply = await new Promise<Reply>((resolve) => {
      pending.set(id, resolve);
      broker.send({ id, url: String(input), method: init.method, headers: init.headers, body: init.body });
    });
    if (!reply.status) throw Error('TRANSPORT_FAILED');
    return new Response(reply.body || null, { status: reply.status });
  }) as typeof fetch;
}
