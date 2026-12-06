---
name: quality-security
description: Review and verify FinSight AI changes for correctness, test coverage, privacy, authorization, and security regressions.
---

# Quality and security

## When to use

Use when adding relevant feature tests, reviewing a change, investigating a defect, or checking security-sensitive behavior.

## Minimal workflow

1. Read `AGENTS.md`, approved criteria, and the changed code plus its immediate dependencies.
2. Identify expected behavior, trust boundaries, tenant data paths, and failure modes.
3. Add or run focused checks for the changed behavior and the highest-risk boundary conditions.
4. Review results and the diff; report concrete findings with impact and location.
5. Do not waive a failing test or security check; explain blockers and required follow-up.

## Best practices

- Prioritize authorization, tenant isolation, input validation, secret handling, and financial precision.
- Test negative paths: forbidden roles, cross-tenant identifiers, malformed input, and dependency failures.
- Use deterministic fixtures and avoid tests that require real credentials or customer data.
- Check logs, errors, responses, and AI outputs for data leakage or unsafe trust assumptions.
- Keep test scope proportional to the change while covering its security-relevant behavior.

## Required verification

- Run relevant tests and available lint, type, and security checks for the affected area.
- Confirm each approved acceptance criterion has a corresponding verification path.
- Report commands and outcomes accurately; call out checks that could not run and why.
