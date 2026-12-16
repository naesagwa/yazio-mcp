## Context

The read layer consumes validated YazioApi data under the P0 and P1 access policies.

## Goals / Non-Goals

Bound request duration, volume and count. Keep diary data in memory only.

## Decisions

Refresh a known expired token before dispatch. Recheck that approval is valid for the active account and session immediately before sending a mutation. After dispatch, HTTP 401 ends the mutation attempt with an authentication error. Token refresh, backoff and Retry-After cannot trigger another mutation. Only reads may be replayed automatically within the retry and time budgets.

Include retry delays in the time budget. Key reads by account, operation, normalized arguments and time zone. Cache only successful results. Centralize limits and TTL settings.

## Risks / Trade-offs

Invalidate stale results after writes, including pending reads. Report schema failures by code without including response content.

## Migration Plan

Enable validation and timeouts first, then retries and caching. Allow independent disabling of retries and caching for diagnosis.
