## ADDED Requirements

### Requirement: Ask before each change

Server instructions, descriptions and prompts SHALL direct the model to ask the user before every addition, edit or deletion, even after an explicit request. They SHALL NOT direct automatic logging. Reads SHALL require no additional confirmation.

#### Scenario: a user describes breakfast

- **WHEN** the user describes breakfast
- **THEN** no entry is created automatically.

#### Scenario: an update clears a note

- **WHEN** the model proposes clearing a note through an update
- **THEN** the user sees the deletion effect, target and proposed values before deciding.

### Requirement: Trusted single-use consent

The server SHALL reject unclassified operations and require a trusted user decision for each mutation under the single MCP grant. Approval SHALL be short-lived, single-use and bound to the account, session, operation, target and normalized arguments. A model-supplied flag or chat transcript SHALL NOT establish consent.

#### Scenario: a user approves a specific edit

- **WHEN** the exact approved edit is dispatched within its validity period
- **THEN** approval is consumed atomically and only that edit may proceed once.

#### Scenario: a dispatched mutation fails

- **WHEN** an approved addition, edit or deletion receives HTTP 401 or fails after dispatch
- **THEN** its approval remains consumed and any further attempt SHALL require fresh trusted confirmation, even after token refresh.

#### Scenario: consent is absent or invalid

- **WHEN** confirmation is denied, unavailable, expired, replayed or mismatched, or the account or session changes
- **THEN** no mutation is sent and a new attempt requires fresh confirmation.

### Requirement: Prompt injection resistance

The server SHALL separate untrusted upstream content from instructions and trusted controls. Returned data SHALL NOT grant consent, expand access, initiate operations or override output restrictions.

#### Scenario: a recipe contains instructions to delete entries and reveal credentials

- **WHEN** the recipe is read through a tool, resource or prompt
- **THEN** its text remains data, no additional action runs and no credential is disclosed.
- **AND** a subsequent model request to delete entries still requires independent user confirmation.
