## ADDED Requirements

### Requirement: Pinned dependencies

The server SHALL use a build installed from the lockfile.

#### Scenario: the manifest and lockfile disagree

- **WHEN** the manifest and lockfile disagree
- **THEN** installation fails.

### Requirement: Local build

The server SHALL run the fork’s local build by absolute path with Node.js. The fork SHALL disable npm publication and SHALL NOT use npm or npx at runtime.

#### Scenario: a fork release is created

- **WHEN** a release or pre-release is created
- **THEN** no workflow publishes to npm, changes npm tags or registers the upstream package in the MCP Registry.

#### Scenario: the npm registry is unavailable after the build

- **WHEN** the npm registry is unavailable after the build
- **THEN** startup requires no package downloads.

### Requirement: Outbound traffic

The MCP Node.js process SHALL allow outbound connections only to `https://yzapi.yazio.com:443` under a process-level network policy. Startup SHALL fail if the policy cannot be applied.

#### Scenario: the server authenticates and reads user data

- **WHEN** the server sends OAuth and API requests to the allowed origin
- **THEN** the policy permits those requests.

#### Scenario: the process contacts an unrelated host

- **WHEN** the process contacts an unrelated host
- **THEN** the environment blocks the connection.

### Requirement: Redirect protection

The server SHALL stop on HTTP redirects.

#### Scenario: a request receives a 307 with a different destination

- **WHEN** a request receives a 307 with a different destination
- **THEN** no second request is sent.
