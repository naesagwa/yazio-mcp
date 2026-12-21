#!/usr/bin/env node
import { serveStdio } from '@modelcontextprotocol/server/stdio';
import { YazioApi } from './api/index.js';
import { createServer } from './server.js';
import { isolate } from './isolate.js';
import { keychain } from './keychain.js';

function stop() {
  console.error('STARTUP_FAILED');
  process.exit(1);
}
process.on('uncaughtException', stop);
process.on('unhandledRejection', stop);

const transport = isolate();
const client = new YazioApi(keychain(process.env.YAZIO_ACCOUNT), {
  fetch: transport,
  userAgent: process.env.YAZIO_USER_AGENT,
});
const enabledTools = process.env.YAZIO_ENABLED_TOOLS?.split(',')
  .map((name) => name.trim())
  .filter(Boolean);
const stdio = serveStdio(() => createServer(client, { enabledTools }), {
  legacy: 'serve',
  onerror: () => console.error('MCP_ERROR'),
});
console.error('MCP_READY');
process.on('SIGINT', async () => {
  await stdio.close();
  process.exit(0);
});
