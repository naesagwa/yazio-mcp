import { createRequire } from 'node:module';
import type { CredentialStore } from './api/http.js';

export function keychain(account = 'default'): CredentialStore {
  if (process.platform !== 'darwin' || !/^[\w.-]{1,64}$/.test(account)) throw Error('KEYCHAIN_UNAVAILABLE');
  const native = createRequire(import.meta.url)('./runtime.node');
  const read = (field: string): string | undefined => native.item(account, field);
  return {
    readRefresh: () => read('refresh'),
    saveRefresh: (token) => native.item(account, 'refresh', token),
    login() {
      const username = read('login');
      const password = read('password');
      if (!username || !password) throw Error('KEYCHAIN_UNAVAILABLE');
      return { username, password };
    },
  };
}
