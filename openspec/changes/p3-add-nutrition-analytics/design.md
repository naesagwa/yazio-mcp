## Context

Use the P0 and P1 registry and DTOs with bounded local-date reads from P2.

## Goals / Non-Goals

Return compact, reproducible results with units and data coverage. Exclude medical conclusions and causal claims.

## Decisions

Proposed defaults include both endpoints, distinguish missing data from zero and round only final results. Compare daily averages over recorded days. Pair daily energy intake with weight change to the next day and compute Pearson correlation.

## Risks / Trade-offs

Report sample counts to expose missing observations. Return an insufficient-data status for fewer than three pairs or zero variance.

## Migration Plan

Verify against a synthetic diary before registering the tools as read operations. Preserve existing explicit allowlists. Remove the tools from the allowlist to roll back.
