---
name: ui-ux
description: Design and refine FinSight AI interaction flows, visual hierarchy, and accessible interface behavior.
---

# UI and UX

## When to use

Use for interface design, user-flow decisions, interaction states, and visual or accessibility reviews.

## Minimal workflow

1. Read `AGENTS.md` and the approved feature criteria; inspect the relevant screens and existing design patterns.
2. Map the primary task and its loading, empty, success, error, and permission states.
3. Choose the smallest coherent layout and interaction that supports the task.
4. Review accessibility, responsive behavior, and sensitive-data presentation.
5. Verify the implemented flow against the approved criteria at relevant viewports.

## Best practices

- Prefer established product patterns and clear labels over novel controls.
- Use semantic structure, keyboard support, visible focus, sufficient contrast, and meaningful status text.
- Make financial values, units, periods, and precision unambiguous; avoid implying unsupported certainty.
- Do not expose another tenant’s information or rely on hidden UI as authorization.
- Keep sensitive values out of unnecessary notifications, previews, and persistent browser storage.

## Required verification

- Exercise primary and alternate states, including empty, error, and denied-access states.
- Check keyboard navigation, focus order, labels, and responsive layout.
- Confirm UI changes do not suggest that client-side controls enforce security.
