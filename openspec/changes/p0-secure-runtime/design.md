## Context

Keep the exported YazioApi client and inject a credential store into the existing refresh flow in src/api/http.ts.

## Goals / Non-Goals

Support secure local execution on macOS.

## Decisions

Configure the Keychain adapter at startup and read secrets during authentication. P1 defers authentication until an authorized data request. Scope entries by account. Use a shared policy for tools, resources and prompts at discovery and invocation. Classify effects to determine when to ask for confirmation. A connected client needs no additional write or delete grant. Preserve explicit allowlists as optional restrictions. Until the P1 confirmation mechanism is available, the P0 guard must reject mutations without trusted approval.

Use explicit output schemas. Project each result into a new object using the operation’s field allowlist, including every nested object and array element. Generate text and structured output from the same validated object. Keep authentication data internal. Never copy raw API objects, headers or exception messages into MCP output. Map failures to safe event codes before serialization or logging.

Remove `get_user`, `yazio://user/profile` and the startup `getUser()` check together. Authenticate via OAuth. Enforce the profile ban in the MCP server’s HTTP client before authentication or dispatch. Match the normalized, version-independent path exactly, ignoring query strings and trailing slashes. Preserve separate paths such as `/user/goals` and `/user/bodyvalues/weight`.

## Risks / Trade-offs

Distinguish transient network failures from token revocation to preserve valid credentials. Scope network restrictions to the server process.

## Migration Plan

Prepare the local build and Keychain entries before switching the client and removing the password from its configuration. To roll back, stop the MCP server and restore a verified build.
