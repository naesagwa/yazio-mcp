## ADDED Requirements

### Requirement: Request deduplication

The server SHALL share equivalent pending reads within one account.

#### Scenario: two identical reads start together

- **WHEN** two identical reads start together
- **THEN** only one API request is made.

### Requirement: In-memory cache

The server SHALL exclude stale results.

#### Scenario: an entry expires or the diary changes

- **WHEN** an entry expires or the diary changes
- **THEN** the next read retrieves fresh data.

### Requirement: Local dates

The server SHALL resolve dates in the local calendar.

#### Scenario: the local date differs from UTC

- **WHEN** the local date differs from UTC
- **THEN** the local date is selected.

### Requirement: Response limits

The server SHALL reject requests exceeding either limit.

#### Scenario: the result exceeds the byte limit

- **WHEN** the result exceeds the byte limit
- **THEN** the client receives a request to narrow the query without partial data.
