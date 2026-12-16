## 1. Document project principles
- [ ] 1.1 Check the current implementation and tests against P0–P3. Identify which controls and calculations remain planned.
- [ ] 1.2 Add README guidance on privacy, data flow, sensitive fields, profile exclusion, the pre-connection warning, default capabilities, user-authored text, credential handling, per-change confirmation and safe failures. Label current and planned behavior.
- [ ] 1.3 Explain local calculations and compact model inputs using the synthetic weekly example. Include units, coverage and the distinction between summaries and explicit detail requests.
- [ ] 1.4 Document prompt injection defenses with a malicious recipe example and add a table of MCP, model and user responsibilities.

## 2. Guide future changes
- [ ] 2.1 Document the OpenSpec lifecycle under Development, from proposal and scenarios through validation, implementation, verification and archiving.
- [ ] 2.2 Extend openspec/config.yaml context with review questions about required fields, permissions, errors, local calculations and response size. Preserve existing constraints.
- [ ] 2.3 Add the seven Definition of Done checks to the README and summarize them in project context. Require evidence or a reason for non-applicability.

## 3. Verify guidance
- [ ] 3.1 Check the README against the specification scenarios, verify example arithmetic and remove unsupported guarantees or token estimates.
- [ ] 3.2 Confirm OpenSpec loads the updated context and validate the changes in strict mode.
