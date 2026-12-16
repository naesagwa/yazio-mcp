## ADDED Requirements

### Requirement: Profile access cannot be enabled

The server SHALL provide no permission, configuration setting, prompt or alternative MCP operation that restores profile access.

#### Scenario: a client has the connection grant

- **WHEN** the client lists tools and resources with the connection grant and the removed names in its allowlist
- **THEN** neither `get_user` nor `yazio://user/profile` appears and no profile operation is offered.

#### Scenario: a client calls a removed endpoint directly

- **WHEN** the client invokes `get_user` or reads `yazio://user/profile` directly
- **THEN** the request fails before Keychain or API access regardless of grants or confirmation.

### Requirement: Personal profile exclusions

The server SHALL exclude account email, first and last names, full name, city, birth date, profile image and subscription details from every MCP channel and logs, including errors and embedded profiles in unrelated results.

#### Scenario: user-authored text contains personal information

- **WHEN** a client explicitly reads a note containing user-entered personal details
- **THEN** the note may be returned without general anonymization subject to P0 account and credential exclusions.

#### Scenario: unrelated data contains personal details

- **WHEN** an authorized operation receives nested profile data in an upstream result or error
- **THEN** the excluded fields are absent at every nesting level.

### Requirement: Lazy sign-in

The server SHALL support discovery without authentication.

#### Scenario: a client connects and calls tools/list

- **WHEN** a client connects and calls tools/list
- **THEN** neither Keychain nor Yazio is accessed.

### Requirement: Environment isolation

The server SHALL isolate the child process environment.

#### Scenario: the parent holds an unrelated secret

- **WHEN** the parent holds an unrelated secret
- **THEN** the MCP process does not inherit it.
