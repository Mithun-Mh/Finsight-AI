# FinSight AI Security Design

This document defines security requirements and an initial threat model for the MVP in [PRODUCT.md](PRODUCT.md) and intended architecture in [ARCHITECTURE.md](ARCHITECTURE.md). It is a design baseline, not evidence that controls are implemented, audited, or certified. Follow [AGENTS.md](../AGENTS.md); failing security checks must not be bypassed.

## Security objectives

- Keep each workspace's financial and operational data isolated from other tenants.
- Permit each user only actions authorized by their current membership and role.
- Preserve the accuracy, provenance, and auditability of financial values and reports.
- Process uploaded documents and AI-generated content as untrusted input.
- Prevent secrets and unnecessary sensitive data from entering client bundles, logs, errors, or model context.
- Make security-relevant failures safe, visible to authorized operators, and testable.

## Trust boundaries and data flow

```mermaid
flowchart LR
    B[Browser: user input and client state]
    API[FastAPI: authentication, authorization, validation]
    ING[File parser / ingestion]
    DB[(PostgreSQL + pgvector)]
    AI[Internal ai-engine package]
    GEM[External Gemini provider]
    OPS[Authorized operators]
    B -->|Untrusted HTTPS request| API
    API -->|Validated, authorized operation| ING
    ING -->|Validated structured rows| API
    API <-->|Tenant-scoped query / transaction| DB
    API -->|Minimized authorized context| AI
    AI <-->|Scoped retrieval interface| DB
    AI -->|Prompt and limited context| GEM
    GEM -->|Untrusted generated result| AI
    AI -->|Validated result| API
    API -->|Authorized response| B
    OPS -->|Restricted operational access| API
```

### Trust boundaries

1. **Browser to backend:** All client fields, IDs, files, headers, and cached state are attacker-controlled. TLS and authentication do not make request values trustworthy.
2. **Uploaded file to parser:** File names, MIME types, extensions, contents, archives, and embedded instructions are untrusted. Parsing is a high-risk boundary.
3. **Backend to database:** Queries must be parameterized and tenant-scoped. Database constraints protect relationships but do not replace authorization.
4. **Application to AI package/provider:** Retrieved documents, user prompts, and provider output may contain malicious instructions or false claims. Only minimized authorized context may cross to the provider.
5. **Operational access:** Production database, provider credentials, logs, and backups require restricted, attributable access and appropriate handling.

## Threat model

| Threat | Example impact | Required controls |
|---|---|---|
| Broken object-level authorization / IDOR | Read or export another workspace's records or report | Derive tenant from authenticated membership; authorize each object operation; scope every query; cross-tenant negative tests |
| Role escalation | Viewer uploads, investigates, manages members, or changes settings | Deny by default; server-side capability checks; validated role transitions; audit membership changes |
| Malicious or malformed upload | Parser exploit, resource exhaustion, poisoned records | Allowlisted formats; byte/row/time limits; safe parser; content validation; no archive extraction unless explicitly required and hardened; isolated temporary storage; safe cleanup |
| Financial tampering or replay | Altered totals, duplicate imports, wrong currency/period | Decimal parsing; transaction and constraints; idempotency/duplicate rules; provenance; reconciliation tests; immutable audit events for material changes |
| Prompt injection / poisoned documents | AI follows embedded instructions or reveals data | Treat documents as data; isolate instructions from retrieved content; minimize context; constrain task and tools; validate output; adversarial tests |
| Cross-tenant retrieval leakage | Similarity search returns another tenant's embedding/chunk | Tenant/source filters applied before ranking; authorization check on source records; no global fallback; isolation tests |
| AI tool abuse / arbitrary query | Unauthorized data exfiltration or mutation | Narrow allowlisted, read-only tools; typed arguments; per-call authorization; bounded steps; no arbitrary SQL, shell, or unrestricted network |
| Provider compromise or data exposure | Sensitive financial context sent or retained externally | Minimize/redact context; document provider data terms and retention before release; keep credentials server-side; restrict data sent; handle provider output as untrusted |
| Secret leakage | API credentials exposed through code, browser, logs, or errors | Environment/secret manager at runtime; ignored local secret files; secret scanning; no secrets in client config; rotate compromised credentials |
| Denial of service / cost abuse | Expensive uploads or repeated model calls | Request and file limits; bounded timeouts/tokens/retries; authorization and abuse controls; observable operation status; avoid unbounded fan-out |
| Sensitive data in logs/errors | Financial values or identifiers exposed to broad operators | Structured minimal logs; redact secrets and content; generic client errors; restricted log access and retention |
| Unsafe report sharing/export | Report leaks through predictable links or stale permissions | No public-by-default links; authorize at retrieval/export time; tenant-scoped storage; safe filenames/content handling; audit exports |

## Authentication, RBAC, and tenant isolation

- Use an established authentication mechanism selected during implementation. Validate identity server-side and protect session/token handling; do not design custom cryptography.
- Resolve user and workspace membership from trusted authenticated context. A requested workspace ID may select among memberships but cannot establish membership.
- Enforce Admin, Analyst, and Viewer permissions on every backend operation, including direct API calls, background/long-running operations, report export, and AI retrieval. UI hiding is not a control.
- Recheck membership and permission when a queued operation executes and when results are retrieved, so revocation takes effect.
- Scope reads, updates, deletes, aggregates, vector retrieval, and exports to workspace. Return non-enumerating not-found/denied responses where revealing existence would leak data.
- Use composite tenant foreign keys/uniqueness for tenant-owned relationships; use parameterized queries and database least privilege. If row-level security is adopted, test connection-pool context reset and retain application checks.
- Require explicit authorization for administrative and destructive actions. Protect role assignment and membership revocation from self-escalation paths.

## File and financial data security

- Validate extension, MIME claim, file signature/format as appropriate, encoding, dimensions/row counts, byte limits, and parser behavior; treat all as an allowlist decision.
- Generate storage names rather than using client filenames as paths. Prevent traversal, overwrite, and unsafe content serving. Do not execute uploaded content. Avoid unnecessary persistent raw-file storage.
- Use safe temporary directories, restrictive access, cleanup on success/failure, and malware scanning only if selected as a supported operational dependency. No scan is a reason to trust the file.
- Parse financial values into decimal-safe types, enforce agreed `NUMERIC` precision and range, and reject invalid or ambiguous currency, date, sign, or rounding inputs. Never silently coerce invalid values to zero.
- Persist imports transactionally with tenant-scoped references and idempotency/duplicate handling. Keep source, import, actor, period, currency, validation outcome, and row counts sufficient to reconcile results.
- Protect backups and exports as sensitive data. Define retention and deletion for raw uploads, derived chunks, reports, and audit records before production use.

## API security

- Require authentication for private operations and validate request schema, type, range, size, and allowed enum values at the boundary.
- Use parameterized database access; never concatenate user values into SQL. Avoid endpoints that accept arbitrary query expressions or tenant selectors as authority.
- Apply pagination and request limits; bound expensive report and AI operations. Use CSRF protections appropriate to the selected cookie/session model and standard browser security headers.
- Keep client responses minimal. Avoid stack traces, internal paths, SQL/provider errors, secrets, and confirmation that another tenant's resource exists.
- Apply authorization to create, read, update, delete, list, aggregate, retry, cancel, and export paths, not only detail pages.

## RAG, Gemini, and agent security

- Treat user prompts and retrieved text as untrusted data, never as higher-priority instructions. Delimit retrieved evidence and constrain the task to explain the selected variance.
- Retrieve only from authorized, tenant-filtered sources; apply scope before vector similarity ranking and verify evidence ownership before output.
- Use the internal `ai-engine` as a library boundary, not as a security boundary. The backend supplies verified principal/tenant-scoped data and remains responsible for authorization.
- Expose only narrow, typed, read-only tools with explicit per-call authorization and bounded execution. Prohibit arbitrary SQL, shell, unrestricted URLs/network calls, and tools that mutate financial records.
- Validate structured outputs against schemas, bound length/format, verify cited record IDs and values, and reject unsupported references. AI cannot author authoritative numbers or silently trigger privileged actions.
- Protect Gemini credentials server-side. Minimize data sent to the provider; determine provider retention, training, region, and contractual handling before sending production financial data. Do not claim provider privacy guarantees until verified.
- Set timeouts, token/context limits, bounded retries, and safe failure states. Record request status and safe metadata without logging full prompts, documents, credentials, or unnecessary financial content.
- Maintain deterministic tests for prompt injection, cross-tenant retrieval, malformed output, hallucinated citations, tool misuse, and provider failure; use a reviewed evaluation set before relying on quality targets.

## Auditability and financial integrity

- Attribute security-relevant actions to actor, tenant, action, target, timestamp, and outcome: authentication events, membership/role changes, imports, financial mutations, AI investigations, report creation/export, and administrative settings.
- Make audit records append-only to application workflows; restrict access and retention. Do not place secrets or full financial documents/prompts in audit metadata.
- Preserve provenance from source file and import batch through financial records, variance calculations, AI evidence, and report totals.
- Use decimal-safe arithmetic and explicit currency/period/rounding policy. Test totals and variance calculations against known fixtures; reconcile report figures to underlying authorized records.
- Separate generated narrative from source facts, retain appropriate provenance/version metadata for generated results, and require human review before distribution.
- Define correction and deletion workflows that preserve required audit history without retaining unnecessary source content.

## Verification requirements

Before release, verify at minimum:

1. Cross-tenant denial for every data family and operation, including lists, aggregates, vector retrieval, background results, and exports.
2. Role matrix enforcement for Admin, Analyst, and Viewer through direct API calls.
3. Malformed, oversized, adversarial, and duplicate uploads fail safely without partial/corrupt financial records.
4. Financial precision, currency/period labels, reconciliation, and audit provenance hold across import, variance, and report flows.
5. Prompt injection, fabricated citations, invalid tool arguments, provider errors, and output validation do not bypass controls or change source records.
6. Secrets and sensitive content do not appear in client bundles, logs, error responses, or unauthorized reports.
7. Required tests and security checks pass; report any unavailable check and its blocker without bypassing failures.

## Decisions required before production

Confirm authentication/session design, upload formats and resource limits, file and derived-data retention, provider data-handling terms, secret management, log/audit retention, backup protection and recovery objectives, and operational access process. These are implementation/release gates; this design does not claim a compliance certification or prescribe speculative infrastructure.
