## 1. Transport resilience

- [ ] 1.1 Bound OAuth and API request duration using AbortSignal.
- [ ] 1.2 Bound retries for transient read failures and apply exponential backoff with jitter. Preserve the P1 single-dispatch rule in authentication and retry handlers.
- [ ] 1.3 Handle 429 and Retry-After in seconds and HTTP-date format.
- [ ] 1.4 Remove raw data fallbacks after safeParse failures and validate API and token responses.
- [ ] 1.5 Map network, authentication, rate limit, schema and API errors to stable codes and safe MCP messages.

## 2. Diary reads

- [ ] 2.1 Coalesce identical concurrent reads and clear pending entries on success or failure.
- [ ] 2.2 Implement a bounded in-memory TTL cache with invalidation after mutations and account changes.
- [ ] 2.3 Use the user’s time zone for calendar boundaries and the current date.
- [ ] 2.4 Set maximum days and serialized response bytes. Check date ranges before calling the API.

## 3. Verification and documentation

- [ ] 3.1 Test transport with fake timers and mocked fetch, including 429 responses, schema failures and retry exhaustion. Count outbound requests for reads and mutations after 401 and token refresh. Assert a single mutation attempt for 401, 429, timeout and connection loss.
- [ ] 3.2 Test concurrency, account switching, daylight saving transitions and both limit boundaries. Document defaults and error codes in the README.
