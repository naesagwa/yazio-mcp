## Context

The README serves users and contributors. OpenSpec project context also guides future proposals. Both need consistent principles as P0–P3 progress independently.

## Goals / Non-Goals

Make the principles easy to find and apply during review. Runtime enforcement, new analytics and token quotas remain outside this documentation change.

## Decisions

- Place the principles before setup and the workflow under Development. Keep the concrete defaults and limitations next to the principles so users can assess the current release.
- Show a warning before connection. The model can read diary data including notes and can add, edit and delete records. Each change requires the user’s decision. Explain that notes can expose personal text and that account data remains protected under the planned policy.
- Illustrate prompt injection with a recipe that requests deletion. Explain why data carries no authority and how the server checks confirmation even if the model follows the embedded instruction.
- Include a responsibility table and one shared Definition of Done. Ask reviewers to record evidence or explain why an item does not apply.
- Use P0 and P1 for access and privacy decisions, P2 for bounded responses and P3 for local calculations. Verify implementation before describing a protection as active.
- Illustrate a seven-day query with five recorded days totaling 10,000 kcal. The server returns 2,000 kcal per recorded day, the period and 5/7 coverage. Missing days stay unknown. The model explains the result. Detailed entries require a separate authorized request.
- Compare the compact result with sending all entries qualitatively. Exact token savings depend on serialization and tokenizer.
- Keep a short review checklist in OpenSpec context and preserve existing repository instructions. Keep the full workflow in the README to avoid duplicating it.

## Risks / Trade-offs

Documentation can drift as controls ship. Review the affected status statements and examples when verifying each change. Use synthetic data throughout.
