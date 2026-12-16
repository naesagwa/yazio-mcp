## Why

The CLI requires a password in the environment and loses its refresh token on restart. The server exposes diary mutations without a local access policy.

## What Changes

- Initialize the macOS Keychain adapter at startup and retrieve credentials for first sign-in. Store the refresh token after sign-in and replace it on rotation. Refresh sessions without reading the password unless the token is missing or revoked.
- Remove the profile tool, resource and startup profile probe. Block all requests to the account profile endpoint in the MCP server while preserving authorized diary, goal and weight operations.
- Use one MCP connection grant for supported reads, additions, edits and deletions by default. Warn users before connection. Require fresh trusted confirmation before each mutation and block it if confirmation is unavailable. Optional allowlists can only narrow access.
- Apply the same restrictions to tools, resources and prompts. Return only required fields. Exclude account data and credentials everywhere, reject invalid responses and log safe event codes.

- Remove npm distribution and the associated MCP Registry publication. The npm package `yazio-mcp` belongs to upstream. Publishing the fork is a separate future change if needed.
- Pin direct build and runtime dependencies, update the lockfile and use npm ci locally and in CI. Document building and running Node with an absolute path to dist/index.js without npx. Provide and test an OS or sandbox policy allowing only HTTPS to `yzapi.yazio.com` on port 443 from the MCP Node.js process. Disable automatic redirects for OAuth and authenticated requests.

## Capabilities

### New Capabilities

- `keychain-auth` — Keychain authentication.
- `mcp-exposure` — Tool access and data exposure.
- `local-runtime` — Isolated local execution.

### Modified Capabilities

None.

## Impact

**BREAKING** The local macOS launch configuration and default tool set change. This affects the CLI, HTTP transport, MCP handlers, build and client configuration.
