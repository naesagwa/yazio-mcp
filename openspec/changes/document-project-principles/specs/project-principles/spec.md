## Purpose

Give users an accurate account of data handling and contributors a consistent way to review changes before implementation.

## ADDED Requirements

### Requirement: Privacy and implementation status

The README SHALL distinguish current behavior from planned protections, explain what Yazio, the local server and the model receive, and identify nutrition and weight data as sensitive even without account identifiers.

#### Scenario: a safeguard remains planned

- **WHEN** a reader checks whether the model can access an account profile
- **THEN** the README describes verified access in the documented version and labels any pending P0 or P1 restrictions as planned.
- **AND** it explains the goal of excluding profile requests, credentials and account identifiers from MCP and minimizing fields for each operation.

### Requirement: Security boundaries

Before setup, the README SHALL warn that a single connection enables reads, additions, edits and deletions by default. It SHALL explain per-change trusted confirmation, local credential handling, safe failures, account exclusions across tools, resources and prompts, and the lack of general anonymization for user-written text. Pending controls SHALL be labeled as planned.

#### Scenario: a reader considers connecting

- **WHEN** a reader reviews the warning
- **THEN** they can tell which data the model can read, what it can change or delete and when they will be asked.

#### Scenario: a reader encounters a malicious recipe

- **WHEN** a reader checks the security section
- **THEN** it explains how prompt injection can appear in Yazio content, why content is treated as data and why it cannot authorize changes or override server restrictions.

### Requirement: Division of responsibilities

The README SHALL assign authentication, access enforcement, confirmation verification, retrieval, filtering, dates, unit conversion, aggregation and statistics to MCP. It SHALL assign intent recognition, tool selection, asking for confirmation, interpretation and explanation to the model.

#### Scenario: the model proposes editing a record

- **WHEN** a contributor checks who authorizes the edit
- **THEN** the user decides, the model asks and the server verifies the decision before execution.

### Requirement: Token-efficient analysis

The documentation SHALL favor deterministic server-side calculations and compact responses for aggregate questions. It SHALL preserve the context needed to interpret missing data and distinguish explicit requests for detail.

#### Scenario: comparing a weekly summary with diary entries

- **WHEN** a contributor reads the synthetic weekly average example
- **THEN** it shows the server computing the average over recorded days and returning the period, units, result and coverage without diary entries.
- **AND** it explains how this reduces model input and arithmetic while leaving interpretation to the model.

### Requirement: OpenSpec development workflow

The README SHALL describe proposing, validating, implementing, verifying and archiving changes. OpenSpec project guidance SHALL prompt authors to assess privacy, security and model workload before implementation.

#### Scenario: proposing a new tool

- **WHEN** a contributor follows the workflow
- **THEN** they can identify the required data, permissions, failure behavior, local calculations and minimal response, and translate these decisions into testable scenarios before writing code.

### Requirement: Definition of Done

The README and OpenSpec project context SHALL require review of each applicable item before declaring a change complete.

#### Scenario: reviewing a change for completion

- **WHEN** a contributor evaluates readiness
- **THEN** they record evidence or a reason for non-applicability for each item below.

1. Requirements and acceptance scenarios match the change and pass strict OpenSpec validation.
2. Required API fields and model-visible fields are justified and minimized.
3. Access, confirmation and prompt injection defenses cover every affected channel.
4. Results, errors, logs and caches have been checked for protected data exposure.
5. Deterministic work stays local and response size has been reviewed.
6. Relevant positive, negative and boundary tests pass with synthetic data.
7. Documentation describes actual behavior, limitations and pending controls accurately.
