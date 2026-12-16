## ADDED Requirements

### Requirement: Request timeout

The server SHALL cancel stalled operations.

#### Scenario: the time budget expires

- **WHEN** the time budget expires
- **THEN** the operation ends with a timeout error.

### Requirement: Safe retries

The server SHALL limit automatic retries of data operations to reads. It SHALL NOT automatically replay a mutation after dispatch, including after authentication failures, rate limits or timeouts.

#### Scenario: a mutation receives HTTP 401

- **WHEN** a dispatched mutation receives HTTP 401
- **THEN** the server returns a safe authentication error and sends no second mutation, even if the token is refreshed.

#### Scenario: a read receives HTTP 401

- **WHEN** a read receives HTTP 401 and token refresh succeeds within the retry and time budgets
- **THEN** the read may be retried within those budgets.

#### Scenario: a connection drops after sending a write

- **WHEN** a connection drops after sending a write
- **THEN** the write is not replayed automatically.

### Requirement: Rate limits

The server SHALL honor the upstream waiting period.

#### Scenario: Retry-After exceeds the remaining budget

- **WHEN** Retry-After exceeds the remaining budget
- **THEN** a rate limit error is returned without an early retry.

### Requirement: Strict validation

The server SHALL reject responses that fail schema validation.

#### Scenario: a required field is missing

- **WHEN** a required field is missing
- **THEN** the payload reaches neither the cache nor MCP.

### Requirement: Typed errors

The server SHALL return a stable error category.

#### Scenario: the API returns an unreadable response

- **WHEN** the API returns an unreadable response
- **THEN** the client receives a format error without the response body.
