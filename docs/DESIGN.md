# FinSight AI Design Brief

This brief defines a minimal, enterprise-oriented interface for the MVP in [PRODUCT.md](PRODUCT.md). It describes intended behavior, not implemented screens. Use semantic, calm layouts that make financial periods, currencies, evidence, and permissions easy to understand. Shared security and engineering rules are in [AGENTS.md](../AGENTS.md).

## Information architecture

### Public routes

- **Landing (`/`)** — concise product purpose, primary benefits, security-conscious language, and clear Sign in / Create account actions. Do not make unsupported performance, compliance, or customer claims.
- **Login (`/login`)** — email/identity and password or configured identity-provider flow, recovery link, and registration link. Show generic authentication failures that do not disclose whether an account exists.
- **Registration (`/register`)** — create an account and initial workspace only if the approved provisioning flow supports it. Keep terms/privacy links and validation clear. If registration is invite-only, present an invitation-required state instead of open signup.

### Private routes

After authentication, use a persistent workspace shell with product mark, workspace name, primary navigation, current user/role, and a compact account menu. On small screens, navigation becomes an accessible menu. Navigation visibility is a convenience; the server remains authoritative for access.

- **Onboarding (`/onboarding`)** — welcome, workspace setup or invitation context, initial member/role setup for Admins, and a short checklist to add financial data. Let users resume incomplete steps.
- **Overview (`/overview`)** — selected reporting period, actual versus budget summary, key trends, notable variances, recent imports, and links to investigate or report. Always show currency and period context.
- **Financial records (`/financial-records`)** — searchable/filterable authorized records, period and account/category filters, clearly labeled totals, and upload entry point for Admin/Analyst. Provide an explicit no-data state.
- **Data sources (`/data-sources`)** — supported imports, upload history/status, validation summary, and source metadata. Present upload and retry controls only to authorized roles; no unsupported live integrations are implied.
- **AI assistant (`/assistant`)** — focused question/investigation workspace over authorized financial evidence. Provide suggested entry points for investigating a selected variance, show evidence alongside the response, and label generated interpretation.
- **Anomalies (`/anomalies`)** — prioritized variance list with amount, percentage when meaningful, comparison period, and status. Selecting an item opens detail with source evidence and an investigate action.
- **Reports (`/reports`)** — report list, period and status, create/preview flow for authorized users, and authorized export. Draft output is clearly marked for review.
- **Team management (`/team`)** — Admin-only member list, invitations, and role changes with confirmation and clear role descriptions. Other roles receive a denied-access state, not a misleading empty list.
- **Settings (`/settings`)** — workspace/profile and approved preferences. Show only settings that are implemented and authorized; separate personal settings from workspace-wide controls.

## Primary user flows

### First use and data setup

`Register or accept invitation → authenticate → join/create authorized workspace → onboarding checklist → upload supported actuals and budget → review validation → confirm import → overview`

If workspace creation or public registration is not enabled, route the user to the approved invitation or support path. Preserve progress after recoverable errors.

### Monitor and investigate

`Overview → choose reporting period → inspect actual vs budget → open anomaly → review underlying records → request AI investigation → inspect evidence and explanation → mark reviewed or return`

AI responses should sit beside source evidence, not replace the financial record. Provide a clear insufficient-evidence state and make generated text distinguishable from verified figures.

### Prepare a report

`Reports → create report → choose period and available sections → generate draft → review figures and narrative → edit or regenerate permitted content → preview → export`

Show a review step before export. If generation fails, retain safe user selections where possible and allow retry without duplicating or silently changing source data.

### Manage team (Admin)

`Team management → invite member → assign least-privilege role → send invitation → review membership/status → change role or revoke access with confirmation`

Confirm consequential changes and indicate that access changes apply server-side. Never expose invitation secrets in shared views or logs.

## Text wireframes

### Overview — desktop

```text
+----------------------------------------------------------------+
| FinSight | Workspace v | Overview Records Sources Anomalies ... | User |
+----------------------------------------------------------------+
| Overview                         Period [ FY / dates       v ]  |
| Currency: USD                                                    |
| [Actuals]       [Budget]       [Variance]       [Data status]   |
| [Actual vs budget trend by period                             ] |
| [Largest variances             ] [Recent data imports          ] |
| [Open anomaly → investigate]    [View all records / reports]    |
+----------------------------------------------------------------+
```

### Anomaly detail — desktop

```text
+----------------------------------------------------------------+
| Breadcrumb: Anomalies / [Variance name]                          |
| Period • currency • actual • budget • variance                  |
| [Trend and comparison context]                                   |
| Source evidence: [authorized records and source references]      |
| AI interpretation (generated; review required) | [Investigate]   |
| [Evidence citations / insufficient evidence / provider status]  |
+----------------------------------------------------------------+
```

### Small-screen overview

```text
+-----------------------------+
| FinSight       [Menu] [User] |
| Overview                    |
| Period [dates        v]      |
| Currency: USD                |
| [Actuals card]               |
| [Budget card]                |
| [Variance card]              |
| [Trend chart, scrollable]    |
| [Top anomalies]              |
| [Recent imports]             |
+-----------------------------+
```

Wireframes are structural: preserve clear hierarchy and reading order; avoid cramming dense tables onto narrow screens.

## Visual system and design tokens

Use navy for navigation, primary text emphasis, and selected actions; white for the main canvas; neutral tones for borders, secondary surfaces, and supporting text. Reserve status colors for status and pair each color with text or an icon.

| Token | Value | Use |
|---|---|---|
| `color-navy-900` | `#10243A` | Main brand/navy, strong headings |
| `color-navy-700` | `#1D3B5A` | Secondary navy, hover/selected surfaces |
| `color-blue-600` | `#2457C5` | Primary interactive action; verify contrast by context |
| `color-white` | `#FFFFFF` | Main canvas and cards |
| `color-neutral-50` | `#F7F8FA` | Page background or subtle section surface |
| `color-neutral-100` | `#EEF1F4` | Muted surface |
| `color-neutral-300` | `#CBD2DA` | Dividers and control borders |
| `color-neutral-600` | `#596575` | Secondary text (check contrast at rendered size) |
| `color-neutral-900` | `#17212B` | Primary text |
| `color-success-700` | `#17663A` | Success state with label/icon |
| `color-warning-700` | `#805500` | Warning state with label/icon |
| `color-danger-700` | `#A12B2B` | Error/destructive state with label/icon |
| `space-1`…`space-6` | 4, 8, 12, 16, 24, 32 px | Consistent spacing scale |
| `radius-control` | 6 px | Inputs and buttons |
| `radius-card` | 10 px | Cards and dialogs |
| `focus-ring` | 2 px outline with 2 px offset | Visible keyboard focus; use contrasting color |

Use a readable sans-serif system stack, tabular numerals for aligned financial columns, and consistent number formats. Do not use color alone for positive/negative variance or status. Validate token contrast in actual combinations before release.

## Reusable components

- **Application shell:** workspace header, responsive navigation, breadcrumbs, account menu.
- **Page header:** title, concise context, period selector, primary action.
- **Metric card:** label, value, currency/unit, comparison period, trend and accessible text equivalent.
- **Data table:** labeled columns, sortable headers where useful, pagination, responsive alternative, empty state.
- **Filter bar:** labeled period/account/category controls, applied-filter summary, clear-all action.
- **Upload panel:** file picker/drop zone, supported formats and limits, validation list, progress and result summary.
- **Status badge and alert:** text plus optional icon, appropriate live announcement for dynamic status.
- **Anomaly row and detail panel:** comparison values, severity context, evidence links, review state.
- **AI response/evidence panel:** generated-content label, source citations, confidence/evidence caveat phrased plainly, copy controls only if approved.
- **Report preview:** draft/review label, period and currency, section outline, export actions.
- **Dialog and confirmation:** concise consequence text, safe default focus, cancel and confirm actions.
- **Form field:** persistent label, hint, validation message, required indicator, and associated error state.

Keep components consistent and composable; do not create abstractions without repeated use.

## Responsive behavior

- Start with a single-column flow that works at 320 CSS pixels without horizontal page scrolling.
- At narrow widths, collapse primary navigation into a labeled menu; keep account and workspace context available.
- Stack metric cards and filters vertically; allow filters to open in a compact panel while showing active-filter summaries.
- Convert wide tables to a prioritized card/list or explicitly labeled horizontally scrollable region with keyboard access. Keep row identity and key financial values visible.
- Keep charts legible with labels, summaries, and an accessible data alternative; do not rely on hover-only detail.
- Make dialogs fit the viewport, scroll internally when needed, and keep actions reachable above the on-screen keyboard.
- Validate layouts at 320, 375, 768, and 1280 CSS-pixel widths and at 200% zoom.

## Accessibility targets

Target **WCAG 2.2 AA** for all public and private user journeys. This is a design and verification target, not a claim of conformance until audited.

- Use semantic landmarks, a logical heading hierarchy, descriptive page titles, and a skip link.
- Ensure complete keyboard operation, visible unobscured focus, logical focus order, and no keyboard traps; manage and restore focus for dialogs and menus.
- Provide accessible names and instructions for controls; associate errors and help text programmatically; announce asynchronous results appropriately.
- Meet WCAG AA text and non-text contrast requirements; never encode meaning by color alone.
- Support reflow at 320 CSS pixels, text resizing to 200%, and adequate target sizes per WCAG 2.2 AA, including the 24 by 24 CSS-pixel minimum target-size criterion where applicable.
- Provide text alternatives and summaries for charts; tables have captions or clear names and proper headers.
- Respect reduced-motion preferences and avoid flashing content.
- Test representative flows with keyboard-only navigation, screen reader review, zoom/reflow, and automated accessibility checks; automated results alone do not establish conformance.

## Interaction states

Every data-driven page and action must define loading, empty, error, success, and denied-access behavior.

| State | Design behavior |
|---|---|
| Loading | Keep page context visible; use restrained skeletons or progress text; announce long operations and allow safe navigation. Do not show fake financial values. |
| Empty | Explain why no data is present and give the next authorized action, such as uploading a file or changing the period. Distinguish no records from zero values. |
| Error | Use plain language, preserve safe form selections, identify the affected operation, and offer a safe retry or next step. Do not expose stack traces, secrets, or cross-tenant existence. |
| Success | Confirm the completed action and its scope, such as accepted rows or report period; update status and provide a relevant next action. |
| Partial validation | Summarize accepted/rejected counts and provide row-level reasons; require explicit confirmation where the workflow allows partial import. |
| AI insufficient evidence | State that the available records do not support a reliable explanation; show available evidence and avoid fabricated causes. |
| Access denied | Explain that the action is unavailable for this account or role without revealing protected resource details; provide a safe navigation path. |
| Offline/provider unavailable | Preserve user work where safe, mark data freshness or operation status, and provide retry guidance without implying completion. |

For destructive or consequential actions, use explicit confirmation and a clear cancel path. Do not represent AI-generated text as verified financial fact.

## Assumptions and open design decisions

- Registration may be open or invitation-only; final screen behavior depends on the approved authentication and provisioning decision.
- The product brief does not define a visual brand identity, supported locales, chart library, or exact export formats. The tokens above are a proposed neutral starting point, not an established brand system.
- Confirm whether report exports are allowed for Viewers through workspace policy before exposing the action.

Keep design decisions aligned with the product scope in [PRODUCT.md](PRODUCT.md) and shared rules in [AGENTS.md](../AGENTS.md).
