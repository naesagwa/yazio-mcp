## 1. Consent for diary changes

- [ ] 1.1 Replace automatic logging instructions with a requirement to ask before each addition, edit or deletion. Keep reads confirmation-free.
- [ ] 1.2 Implement trusted confirmation with a documented finite timeout, account and session binding, exact operation, target and arguments, atomic single use and invalidation on disconnect or account switch. Prevent the HTTP 401 handler from resending a mutation under the same approval.
- [ ] 1.3 Classify actual effects including clearing via updates. Reject unclassified operations. Show the user the exact proposed change.
- [ ] 1.4 Separate upstream content from instructions and trusted controls in tools, resources, prompts and confirmations.

## 2. Profile and session privacy

- [ ] 2.1 Ensure no grant, allowlist, prompt or alternative handler restores profile access. Exclude account and profile fields in unrelated results, errors and logs.
- [ ] 2.2 Defer secret access and sign-in until the first authorized data request.
- [ ] 2.3 Launch the server with a minimal explicit list of environment variables.

## 3. Verification and documentation

- [ ] 3.1 Update test/instructions.test.ts and test/tools.test.ts to cover permissions, denied confirmation and attempted consent reuse with changed arguments.
- [ ] 3.2 Use a fake client to verify lazy sign-in and resource filtering. Document the single grant, user-authored text exception, confirmation and startup in the README.
- [ ] 3.3 Test discovery and direct calls with the connection grant and legacy profile names in the allowlist. Verify denied requests make no Keychain or API calls. Inject synthetic personal fields into nested profiles, unrelated results and errors and check all MCP output and logs for leaks.
- [ ] 3.4 Test approved changes, clearing via updates, concurrent replay, expiry, account and session changes and unavailable confirmation. Verify that a failed dispatch consumes approval and only fresh confirmation permits another attempt.
- [ ] 3.5 Test injected instructions in notes, product names and recipes across MCP channels. Verify ordinary prose remains readable, no action is authorized and protected values stay hidden.
