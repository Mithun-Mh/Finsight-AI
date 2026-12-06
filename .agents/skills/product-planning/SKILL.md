---
name: product-planning
description: Turn approved FinSight AI goals into scoped requirements, user flows, and acceptance criteria before implementation.
---

# Product planning

## When to use

Use when shaping a feature request, defining its scope, or resolving product behavior before coding.

## Minimal workflow

1. Read the relevant product context and shared rules in `AGENTS.md`.
2. Identify users, their goal, and the problem the change addresses.
3. Define the smallest useful scope, key flow, and observable acceptance criteria.
4. Note dependencies, assumptions, data needs, and security-sensitive decisions.
5. Share the plan for approval when requirements are not yet approved; do not implement beyond approval.

## Best practices

- State outcomes in user terms; keep requirements testable and concise.
- Consider tenant roles, permissions, financial data sensitivity, and failure states.
- Distinguish confirmed requirements from assumptions; ask only about decisions that block safe scope.
- Avoid prescribing architecture or adding work without a product need.

## Required verification

- Check each acceptance criterion is observable and within the approved scope.
- Confirm the plan accounts for tenant boundaries, authorization, and sensitive data where relevant.
- Ensure unresolved assumptions and dependencies are explicit before handoff.
