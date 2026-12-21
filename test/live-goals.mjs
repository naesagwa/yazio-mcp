// Explicit opt-in only. Exercise the built CLI and discard the goals response.
import { spawn } from 'node:child_process';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';

const account = process.argv[2];
if (!account || !/^[\w.-]{1,64}$/.test(account)) {
  console.error('KEYCHAIN_ALIAS_REQUIRED');
  process.exit(1);
}

const child = spawn(process.execPath, [fileURLToPath(new URL('../dist/index.js', import.meta.url))], {
  env: { PATH: '/usr/bin:/bin', YAZIO_ACCOUNT: account, YAZIO_ENABLED_TOOLS: 'get_user_goals' },
  stdio: ['pipe', 'pipe', 'ignore'],
  timeout: 75000,
});
function send(method, params, id) {
  child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n');
}

let verified = false;
try {
  send('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'probe', version: '1' } }, 1);
  for await (const line of createInterface({ input: child.stdout })) {
    const { id, result, error } = JSON.parse(line);
    if (error || result?.isError) break;
    if (id === 1) {
      send('notifications/initialized', {});
      send('tools/call', { name: 'get_user_goals', arguments: {} }, 2);
    } else if (id === 2) {
      verified = typeof result?.structuredContent?.['energy.energy'] === 'number';
      break;
    }
  }
} catch {
  verified = false;
} finally {
  child.stdin.end();
  child.kill();
}
console.log(verified ? 'AUTHENTICATED_READ_OK' : 'AUTHENTICATED_READ_FAILED');
process.exitCode = verified ? 0 : 1;
