## 1. Keychain authentication

- [ ] 1.1 Initialize the macOS Keychain adapter at startup and retrieve credentials for first sign-in.
- [ ] 1.2 Store the refresh token after sign-in and replace it on rotation.
- [ ] 1.3 Refresh sessions without reading the password unless the token is missing or revoked.

## 2. Tool access and data exposure

- [ ] 2.1 Enable supported reads and mutations under one connection grant. Require trusted confirmation before every mutation and deny it when confirmation is unavailable.
- [ ] 2.2 Apply shared restrictions and optional allowlists to tools, resources and prompts at discovery and invocation. Document Codex enabled_tools and warn before setup that the model can read, change and delete data.
- [ ] 2.3 Define minimal recursive allowlists for each tool, resource and prompt. Render text and structured results from one validated projection. Reject missing schemas and invalid responses without raw fallback.
- [ ] 2.4 Replace raw exceptions and responses in CLI, MCP and HTTP logs with safe event codes.
- [ ] 2.5 Enforce the credential and account exclusions across all MCP channels and logs, including nested values and free text.
- [ ] 2.6 Remove `get_user`, `yazio://user/profile` and the startup profile probe. Block all methods on the normalized profile endpoint before authentication or dispatch in the MCP server.

## 3. Isolated local execution

- [ ] 3.1 Pin direct build and runtime dependencies, update the lockfile and use npm ci locally and in CI.
- [ ] 3.2 Remove npm distribution for the fork. Set `private: true`, remove npm publish and dist-tag jobs and the npm-backed MCP Registry publication, and clean up related release metadata and scripts. Preserve build and test checks.
- [ ] 3.3 Remove upstream npm install and npx launch instructions from fork setup docs and client examples. Configure Node to run the fork’s local `dist/index.js` by absolute path. Keep npm for development and builds only.
- [ ] 3.4 Disable automatic redirects for OAuth and authenticated requests.
- [ ] 3.5 Enforce default-deny outbound access for the MCP Node.js process on macOS using an OS or sandbox policy. Allow only `https://yzapi.yazio.com:443` for OAuth and API calls. Fail closed if enforcement is unavailable.

## 4. Verification and documentation

- [ ] 4.1 Test first sign-in, restart, revocation, rotation and Keychain failures with a fake store.
- [ ] 4.2 Test default reads, confirmation failure and alternate access through resources and prompts. Automate access, redirect and exact output field tests. Inject synthetic credentials and account identifiers into successful, malformed and error responses. Check every MCP channel and captured CLI, HTTP and MCP logs for leaks.
- [ ] 4.3 Verify a clean build and local startup on macOS without npm or npx on the runtime PATH. Check that release workflows cannot publish the fork to npm.
- [ ] 4.4 Test the actual sandboxed Node process on macOS. Verify OAuth and API access succeeds and direct connections outside the HTTP client to npm, other Yazio hosts, raw IPs and alternate ports fail. Verify unrelated Node processes remain unaffected. Document setup and rollback in the README.
- [ ] 4.5 Use a fake transport to assert zero profile requests during startup, OAuth, refresh and supported operations. Test blocked GET and PATCH variants and successful authorized diary, goals and weight requests.
