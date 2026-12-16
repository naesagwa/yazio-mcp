## Why

The P0–P3 plans describe individual safeguards and calculations. Users need to understand what reaches the model today, and contributors need consistent criteria for deciding what future tools should expose and compute.

## What Changes

- Add a README section on project principles. Distinguish verified behavior from planned safeguards and examples.
- Protect privacy by requesting and returning only necessary data. Keep credentials, account identifiers and profile access out of MCP.
- Explain the single connection grant, default read and mutation capabilities, confirmation before every change, account exclusions, user-written text and prompt injection defenses. Warn users before setup.
- Save model tokens by computing deterministic results locally and returning compact summaries with units and coverage. Leave interpretation to the model.
- Document MCP and model responsibilities. Add a Definition of Done to the OpenSpec workflow and a concise checklist to project context.

## Capabilities

### New Capabilities

- `project-principles` — User-facing documentation and contributor guidance for privacy, security, token efficiency and OpenSpec development.

### Modified Capabilities

None.

## Impact

Documentation and planning guidance in README.md and openspec/config.yaml. No runtime, API, permission or dependency changes. P0–P3 retain ownership of implementation and verification.
