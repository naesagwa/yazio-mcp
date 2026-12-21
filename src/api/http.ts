// Based on https://github.com/juriadams/yazio by Juri Adams and its contributors.
import { DisclosureGuard } from './disclosure.js';
import type * as z from 'zod';
import { TokenResponseSchema } from './schemas.js';

export const API_URL = 'https://yzapi.yazio.com';
// Each version is the API of one app generation: newer ones add endpoints and fields, some also added to older ones.
export const DEFAULT_API_VERSION = 'v15';
// From this version on, most endpoints answer 403 version_blocked unless the user agent names an app build they still support
export const MIN_USER_AGENT_GATED_VERSION = 20;

// From https://github.com/juriadams/yazio/blob/main/src/utils/constants.ts
export const DEFAULT_CLIENT_ID = '1_4hiybetvfksgw40o0sog4s884kwc840wwso8go4k8c04goo4c';
export const DEFAULT_CLIENT_SECRET = '6rok2m65xuskgkgogw40wkkk8sw0osg84s8cggsc4woos4s8o';

const EXPIRY_MARGIN_MS = 60_000;

export interface Credentials {
  username: string;
  password: string;
  clientId?: string;
  clientSecret?: string;
}

export interface CredentialStore {
  readRefresh(): string | undefined;
  saveRefresh(token: string): void;
  login(): Credentials;
}

export interface Token {
  token_type: string;
  access_token: string;
  refresh_token: string;
  expires_in: number;
  /** Epoch ms */
  expires_at: number;
}

export type QueryValue = string | number | boolean | undefined;

export interface RequestOptions<T> {
  query?: Record<string, QueryValue>;
  body?: unknown;
  schema?: z.ZodType<T>;
  /** For an endpoint that the default version lacks or answers with less data, e.g. 'v16' */
  version?: string;
}

export interface YazioHttpOptions {
  fetch?: typeof fetch;
  /** Sent only to API versions that check it, from MIN_USER_AGENT_GATED_VERSION on */
  userAgent?: string;
}

export class YazioApiError extends Error {
  constructor(readonly status: number) {
    super('HTTP_FAILED');
    this.name = 'YazioApiError';
  }
}

class Revoked extends Error {}

export class YazioHttp {
  private readonly fetch: typeof fetch;
  private token: Token | null = null;
  private pendingToken: Promise<Token> | null = null;
  private readonly credentials: Credentials | CredentialStore;
  private readonly userAgent?: string;

  constructor(credentials: Credentials | CredentialStore, options: YazioHttpOptions = {}) {
    this.credentials = credentials;
    this.fetch = options.fetch ?? globalThis.fetch;
    this.userAgent = options.userAgent;
  }

  private mcp = false;
  private guard = new DisclosureGuard();

  assertSafe(value: unknown) {
    this.guard.check(value);
  }

  restrictToMcp() {
    this.mcp = true;
    if ('username' in this.credentials) this.guard.observe(this.credentials);
    this.guard.observe(this.token);
    this.guard.observe([DEFAULT_CLIENT_ID, DEFAULT_CLIENT_SECRET], true);
  }

  async request<T = void>(method: string, path: string, options: RequestOptions<T> = {}): Promise<T> {
    const version = options.version ?? DEFAULT_API_VERSION;
    const url = this.buildUrl(version, path, options.query);
    if (this.mcp) {
      const pathname = new URL(url).pathname;
      if (
        /%(?:25|2f|5c|3f|23)/i.test(pathname) ||
        /^\/(?:v\d+\/)*user\/*$/i.test(decodeURIComponent(pathname).replace(/\/+/g, '/'))
      )
        throw Error('PROFILE_DENIED');
    }
    const userAgent = Number(version.slice(1)) >= MIN_USER_AGENT_GATED_VERSION ? this.userAgent : undefined;
    const send = (token: Token) => this.send(method, url, token, options.body, userAgent);
    let token = await this.authenticate();
    let response = await send(token);

    // The server can revoke a token before expires_at; renew it once and retry
    if (response.status === 401) {
      this.invalidate(token);
      // A retry of a mutation would need a new trusted confirmation.
      if (this.mcp && method !== 'GET') throw new YazioApiError(401);
      token = await this.authenticate();
      response = await send(token);
    }

    if (!response.ok) {
      throw new YazioApiError(response.status);
    }

    if (!options.schema) {
      if (this.mcp && method === 'GET') throw Error('NO_SCHEMA');
      return undefined as T;
    }

    const data: unknown = await this.parse(response);
    if (this.mcp) this.guard.observe(data);
    const result = options.schema.safeParse(data);
    if (result.success) return result.data;

    throw Error('INVALID_RESPONSE');
  }

  async authenticate(): Promise<Token> {
    if (this.token && this.token.expires_at - EXPIRY_MARGIN_MS > Date.now()) {
      return this.token;
    }
    this.pendingToken ??= this.renewToken().finally(() => {
      this.pendingToken = null;
    });
    return this.pendingToken;
  }

  private invalidate(token: Token): void {
    if (this.token === token) {
      this.token = { ...token, expires_at: 0 };
    }
  }

  private async renewToken(): Promise<Token> {
    const refreshToken = 'readRefresh' in this.credentials ? this.credentials.readRefresh() : this.token?.refresh_token;
    const refreshed = refreshToken
      ? await this.requestToken({ grant_type: 'refresh_token', refresh_token: refreshToken }).catch((error) => {
          if (error instanceof Revoked) return null;
          throw error;
        })
      : null;
    if (refreshed) {
      this.token = refreshed;
      return refreshed;
    }
    const login = 'login' in this.credentials ? this.credentials.login() : this.credentials;
    this.token = await this.requestToken({
      grant_type: 'password',
      username: login.username,
      password: login.password,
    });
    return this.token;
  }

  private async requestToken(grant: Record<string, string>): Promise<Token> {
    if (this.mcp) this.guard.observe(grant);
    const response = await this.fetch(`${API_URL}/${DEFAULT_API_VERSION}/oauth/token`, {
      redirect: 'error',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        client_id: ('clientId' in this.credentials ? this.credentials.clientId : undefined) ?? DEFAULT_CLIENT_ID,
        client_secret:
          ('clientSecret' in this.credentials ? this.credentials.clientSecret : undefined) ?? DEFAULT_CLIENT_SECRET,
        ...grant,
      }),
    });
    if (!response.ok) {
      if (
        grant.grant_type === 'refresh_token' &&
        [400, 401].includes(response.status) &&
        (await this.parse(response))?.error === 'invalid_grant'
      )
        throw new Revoked();
      // Don't echo the body: it can repeat the submitted credentials
      throw new YazioApiError(response.status);
    }
    const data: unknown = await this.parse(response);
    if (this.mcp) this.guard.observe(data);
    const result = TokenResponseSchema.safeParse(data);
    if (!result.success) throw Error('INVALID_TOKEN_RESPONSE');
    const token = result.data;
    if ('saveRefresh' in this.credentials) this.credentials.saveRefresh(token.refresh_token);
    return { ...token, expires_at: Date.now() + token.expires_in * 1000 };
  }

  private async parse(response: Response) {
    try {
      return await response.json();
    } catch {
      throw Error('INVALID_RESPONSE');
    }
  }

  private send(method: string, url: string, token: Token, body: unknown, userAgent?: string): Promise<Response> {
    const headers: Record<string, string> = { Authorization: `Bearer ${token.access_token}` };
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    if (userAgent) headers['User-Agent'] = userAgent;
    return this.fetch(url, {
      redirect: 'error',
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  }

  private buildUrl(version: string, path: string, query?: Record<string, QueryValue>): string {
    const url = new URL(`${API_URL}/${version}${path}`);
    for (const [key, value] of Object.entries(query ?? {})) {
      if (value !== undefined) url.searchParams.set(key, String(value));
    }
    return url.toString();
  }
}
