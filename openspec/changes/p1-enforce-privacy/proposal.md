## Why

P0 removes profile access. Other API responses can still contain personal details. Server instructions can encourage unsolicited diary entries.

## What Changes

- Under the single P0 grant, instruct the model to ask before each addition, edit or deletion. Verify each decision through a trusted channel. One approval covers one outbound mutation attempt, even if it fails. Remove automatic logging directives.
- Treat upstream text as untrusted data. Prevent prompt injection from authorizing actions or changing policy. Allow user-written notes without general personal-data redaction.
- Preserve the profile ban and account exclusions everywhere. Defer secret access and sign-in until the first authorized data request. Launch with a minimal environment.

## Capabilities

### New Capabilities

- `operation-consent` — Consent for diary changes.
- `session-privacy` — Profile and session privacy.

### Modified Capabilities

None.

## Impact

**BREAKING** No permission can restore the removed profile tool or resource. Changes affect src/index.ts, src/server.ts, resources, instructions, tests and launch settings.
