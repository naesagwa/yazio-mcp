## ADDED Requirements

### Requirement: Single MCP grant

One connection grant SHALL enable supported reads, additions, edits and deletions by default. Setup SHALL warn that the model can read, change and delete data. Reads SHALL require no per-call approval. Every mutation SHALL require fresh trusted user confirmation before execution. If confirmation is unavailable, the server SHALL reject the mutation.

#### Scenario: a user connects with default settings

- **WHEN** the client lists operations and reads a diary note
- **THEN** supported editing and deletion tools are available alongside reads and the note requires no extra permission.

#### Scenario: confirmation is unavailable

- **WHEN** the model attempts a change without trusted confirmation
- **THEN** the server sends no mutation to Yazio.

### Requirement: Common access policy

The server SHALL enforce the same data restrictions across tools, resources and prompts at discovery and invocation. Explicit allowlists SHALL only narrow access. No alternative representation SHALL bypass a restriction on the underlying operation.

#### Scenario: a restricted operation has multiple entry points

- **WHEN** the client tries to retrieve restricted data through a tool, resource, embedded resource or generated prompt
- **THEN** none of those paths disclose it, including in metadata or errors.

#### Scenario: an explicit tool allowlist is empty

- **WHEN** the client lists or calls tools
- **THEN** no tools are available.

### Requirement: No account profile access

The MCP server SHALL remove `get_user` and `yazio://user/profile` and SHALL NOT read or modify the account profile. It SHALL block every HTTP method on the normalized profile path `/user`, including `GET` and `PATCH`, before authentication or dispatch, regardless of configuration.

#### Scenario: a handler attempts a profile request

- **WHEN** a handler targets the profile endpoint with an API version prefix, trailing slash or query string
- **THEN** the server rejects the request locally without Keychain access or network traffic.

#### Scenario: the server authenticates and reads authorized data

- **WHEN** the server starts, signs in, refreshes a session or reads diary entries, goals or weight
- **THEN** no profile request occurs and the profile restriction leaves authorized subpaths such as `/user/goals` available.

### Requirement: Minimal DTOs

Each tool, resource and generated prompt SHALL have a recursive output allowlist limited to fields needed for its declared purpose. The server SHALL derive all representations from the same validated projection and deny output when no schema exists.

#### Scenario: a daily totals operation receives detailed entries

- **WHEN** an operation requests only daily calories and macronutrients
- **THEN** text and structured results contain only energy, protein, fat and carbohydrates in the declared units, without entries, notes or profile data.

#### Scenario: the API adds an unknown field

- **WHEN** the API adds an unknown field
- **THEN** all MCP representations omit that field.

### Requirement: Credential and account isolation

The server SHALL exclude credentials, account email addresses, logins, passwords, client secrets, cookies, authorization headers, all tokens (including `access_token`, `refresh_token` and `user_token`) and account identifiers (including account `uuid`, `siwa_user_id` and `stripe_customer_id`) from all MCP channels and logs. This prohibition SHALL override any allowlist and apply to values regardless of field name or nesting.

#### Scenario: a user writes personal details in a note

- **WHEN** a note contains personal details alongside known account identifiers, account email or authentication secrets
- **THEN** the account and credential exclusions still apply without requiring general anonymization of the remaining prose.

#### Scenario: sensitive values appear in nested data and messages

- **WHEN** upstream data contains synthetic secrets or account identifiers in arrays, renamed fields or free text
- **THEN** none appear in discovery, instructions, prompts, tool text, structured content, resources, metadata, notifications, errors or logs.

### Requirement: Safe response failures

The server SHALL reject malformed or invalid API responses and invalid output projections. It SHALL return only a safe error code without raw or partial results, exception text or validation details.

#### Scenario: validation fails after an upstream change

- **WHEN** a required field has the wrong type and the response contains a synthetic secret
- **THEN** the operation fails with a safe code and neither MCP nor logs receive the payload or validation details.

### Requirement: Safe logging

The server SHALL exclude credentials, tokens, personal data and raw responses from logs.

#### Scenario: an API error includes a password, token and email

- **WHEN** an API error includes a password, token and email
- **THEN** none of those values appear in logs.
