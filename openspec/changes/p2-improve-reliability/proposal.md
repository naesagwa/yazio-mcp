## Why

The HTTP client can return unchecked data after schema mismatches. Repeated reads and large date ranges increase load.

## What Changes

- Bound OAuth and API request duration using AbortSignal. Preserve P1 single-use consent across token refreshes. Never automatically resend mutations. Bound retries for transient read failures and apply exponential backoff with jitter. Handle 429 and Retry-After in seconds and HTTP-date format. Remove raw data fallbacks after safeParse failures and validate API and token responses. Map network, authentication, rate limit, schema and API errors to stable codes and safe MCP messages.
- Coalesce identical concurrent reads and clear pending entries on success or failure. Implement a bounded in-memory TTL cache with invalidation after mutations and account changes. Use the user’s time zone for calendar boundaries and the current date. Set maximum days and serialized response bytes. Check date ranges before calling the API.

## Capabilities

### New Capabilities

- `api-resilience` — Transport resilience.
- `diary-reads` — Diary reads.

### Modified Capabilities

None.

## Impact

**BREAKING** Invalid responses become errors. This affects src/api/http.ts, schemas, the read layer between MCP and YazioApi, and error handling.
