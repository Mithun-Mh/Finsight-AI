# MVP Implementation Tasks

This backlog decomposes the MVP in [PRODUCT.md](PRODUCT.md). Tasks describe planned work, not completed work. Dependencies are task IDs and must be satisfied before implementation begins. Resolve the blocking product assumptions listed in `PRODUCT.md` as part of the relevant task refinement. Follow shared rules in [AGENTS.md](../AGENTS.md).

## Foundation

| ID | Task | Dependencies | Completion criteria |
|---|---|---|---|
| FS-001 | Confirm MVP decisions: upload schemas and limits, authentication/workspace provisioning, currency and reporting calendar, variance materiality, exports, retention, and deployment targets. | None | Product decisions are recorded; unresolved items have owners and do not block safe implementation silently. |
| FS-002 | Establish frontend, backend, and installable `ai-engine` package boundaries and local development configuration. | FS-001 | Agreed stack starts in the documented local environment; secrets are supplied through ignored local configuration and never committed. |
| FS-003 | Implement authentication, tenant context, and server-side Admin/Analyst/Viewer authorization primitives. | FS-002 | Protected operations deny by default; role rules and tenant-scoped access have automated positive and negative tests. |
| FS-004 | Define tenant-scoped financial data model, decimal precision, currency, period, and migration approach. | FS-001, FS-003 | Schema preserves agreed financial precision and tenant ownership; constraints and migration behavior are tested. |

## Financial data and monitoring

| ID | Task | Dependencies | Completion criteria |
|---|---|---|---|
| FS-005 | Implement validated financial actuals and budget upload with reviewable row errors and safe retry behavior. | FS-003, FS-004 | Supported formats and limits are enforced; totals reconcile; invalid rows are not silently imported; Viewer upload is denied. |
| FS-006 | Implement tenant-scoped performance queries and dashboard for period-based actual versus budget monitoring. | FS-004, FS-005 | Admin, Analyst, and Viewer see only authorized values; missing data is explicit; figures, periods, and currencies are labeled. |

## AI investigation and reports

| ID | Task | Dependencies | Completion criteria |
|---|---|---|---|
| FS-007 | Implement `ai-engine` package interfaces and controlled Gemini/LangGraph variance investigation workflow. | FS-003, FS-004, FS-006 | Analyst-only invocation uses tenant-filtered evidence, allowlisted tools, validated outputs, bounded provider calls, and deterministic tests; arbitrary SQL is unavailable. |
| FS-008 | Implement variance investigation interface with evidence display and insufficient-evidence/provider-failure states. | FS-006, FS-007 | Facts and interpretation are distinguished; citations/evidence are inspectable; unauthorized calls and unsupported assertions are handled per acceptance criteria. |
| FS-009 | Implement management report assembly, preview, and authorized export for an agreed MVP format. | FS-003, FS-006, FS-008 | Totals reconcile to scoped data; narrative is reviewable; retrieval and export enforce current authorization and tenant boundaries. |

## Quality and release readiness

| ID | Task | Dependencies | Completion criteria |
|---|---|---|---|
| FS-010 | Add end-to-end tests for workspace setup, role permissions, upload, monitoring, investigation, and reporting. | FS-003, FS-005, FS-006, FS-008, FS-009 | Acceptance journeys pass, including forbidden-role and cross-tenant negative cases. |
| FS-011 | Verify security, privacy, financial correctness, accessibility, reliability, and agreed performance targets for MVP. | FS-010 | Findings are resolved or explicitly accepted by authorized stakeholders; no failing required checks are bypassed. |
| FS-012 | Document setup, supported inputs, role behavior, limitations, operational configuration, and release procedure. | FS-002, FS-005, FS-007, FS-009, FS-011 | Documentation matches implemented behavior; secrets are not included; deployment is performed only when separately approved. |

## Dependency order

`FS-001 → FS-002 → FS-003 → FS-004 → FS-005 → FS-006 → FS-007 → FS-008 → FS-009 → FS-010 → FS-011 → FS-012`

Additional dependencies are listed per task. Tasks may proceed in parallel only when all listed dependencies are complete and shared interfaces are agreed. No task authorizes automatic Git push or deployment.
