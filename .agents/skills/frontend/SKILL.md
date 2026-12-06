---
name: frontend
description: Implement approved FinSight AI frontend features in Next.js and TypeScript using existing project patterns.
---

# Frontend engineering

## When to use

Use when implementing or maintaining browser-facing features in the Next.js frontend.

## Minimal workflow

1. Read `AGENTS.md`, approved criteria, and only the relevant frontend files and design guidance.
2. Trace existing routing, component, data-fetching, and form-validation patterns.
3. Make the smallest typed change that meets the criteria; keep presentation separate from domain rules where useful.
4. Handle loading, empty, error, and unauthorized states without leaking sensitive details.
5. Run the targeted checks relevant to changed files and review the resulting diff.

## Best practices

- Preserve existing conventions; use semantic HTML and accessible interaction patterns.
- Treat browser state and submitted values as untrusted; validate inputs on the server as well.
- Enforce permissions and tenant isolation through backend APIs, never UI conditionals alone.
- Keep secrets and privileged credentials out of client bundles, logs, and browser storage.
- Format financial values deliberately and avoid client-side arithmetic as the authoritative result.

## Required verification

- Run relevant lint, type, build, and feature tests available in the repository.
- Verify affected routes and UI states, including validation and API failure behavior.
- Confirm no secret, tenant data, or unauthorized action is exposed in client output.
