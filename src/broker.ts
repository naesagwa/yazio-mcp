// Separate process. No client-controlled fetch options, redirects, proxy
// environment, alternate authorities or arbitrary request headers.
import type { Reply } from './isolate.js';

interface RequestMessage {
  id: number;
  url: string;
  method: string;
  headers: Record<string, string>;
  body?: string;
}

process.on('disconnect', () => process.exit(0));
process.on('message', async (request: RequestMessage) => {
  const reply: Reply = { id: request.id };
  try {
    const url = new URL(request.url);
    if (
      url.origin !== 'https://yzapi.yazio.com' ||
      url.username ||
      url.password ||
      !/^\/v\d+\//.test(url.pathname) ||
      !['GET', 'POST', 'PUT', 'PATCH', 'DELETE'].includes(request.method)
    )
      throw Error('DENIED');
    const headers = new Headers();
    for (const key of ['Authorization', 'Content-Type', 'User-Agent']) {
      if (request.headers[key]) headers.set(key, request.headers[key]);
    }
    const response = await fetch(url, {
      method: request.method,
      body: request.body,
      headers,
      redirect: 'error',
      signal: AbortSignal.timeout(30000),
    });
    reply.body = await response.text();
    reply.status = response.status;
  } catch {
    // An absent status is the only failure signal across the pipe.
  }
  process.send?.(reply);
});
