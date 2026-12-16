## Context

Build on the P0 tool registry, output schemas and Keychain integration.

## Goals / Non-Goals

Keep reading simple and require an informed decision for each change. The server does not inspect conversation history.

## Decisions

The model initiates a user-facing confirmation for each concrete change. A trusted client UI or local dialog can serve as the question itself. Display the effect, target and final values before dispatch. Bind the decision to the active account, session, operation, target and normalized arguments. Use a short finite expiry and consume the approval atomically immediately before the first outbound mutation attempt. Enforce this at the HTTP boundary from P1 onward, including the existing 401 handler. No response or token refresh restores consumed approval. Discard pending approvals on disconnect or account change. Never accept model assertions of consent.

Classify effects from the operation and arguments, including clearing a note via an update. Treat Yazio text as untrusted data, keep it separate from instructions and render it as inert quoted content in confirmations. Do not rely on the model to enforce the policy.

Apply P0 exclusions to all paths. User-written prose may contain personal details. Do not promise general anonymization. Keep profile access disabled.

## Risks / Trade-offs

Fall back to read-only access when trusted confirmation is unavailable. Review resources and prompts alongside tools.

## Migration Plan

Verify ordinary reads and each confirmation path. If confirmation fails, keep reads available and block mutations.
