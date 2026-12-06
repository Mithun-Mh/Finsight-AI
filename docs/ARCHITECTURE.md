# FinSight AI Architecture

This document describes the intended MVP architecture for [PRODUCT.md](PRODUCT.md). It is a modular monolith: one frontend, one backend application, one PostgreSQL database, and an internal installable Python `ai-engine` package imported by the backend. The package is not a microservice and has no independent network boundary or deployment. No infrastructure beyond the approved stack is assumed. Follow shared engineering rules in [AGENTS.md](../AGENTS.md).

## System context

```mermaid
flowchart LR
    U[Admin / Analyst / Viewer] -->|HTTPS| FE[Next.js frontend]
    FE -->|Authenticated API requests| API[FastAPI backend]
    API --> AUTH[Authentication and authorization]
    API --> MOD[Domain modules]
    MOD --> DB[(PostgreSQL<br/>tenant-scoped data + pgvector)]
    MOD --> FILE[Validated file ingestion]
    MOD --> AI[Internal Python ai-engine package]
    AI -->|Narrow Gemini client calls| GEM[Gemini API]
    AI -->|Scoped retrieval interface| DB
```

The frontend is an untrusted presentation client. FastAPI owns business rules, authorization, tenant scoping, validation, and persistence. PostgreSQL is the system of record for financial data. The backend invokes the internal `ai-engine` package through typed Python interfaces; that package orchestrates retrieval and model calls but does not own authentication, bypass backend authorization, or write authoritative financial values.

## Module boundaries

| Module | Responsibilities | Must not own |
|---|---|---|
| `frontend/` | Next.js routes, accessible UI, form-level feedback, authenticated API client, presentation state | Authorization decisions, secrets, authoritative calculations, direct database/model access |
| `backend/` API layer | FastAPI routing, request/response schemas, authentication integration, error mapping | UI behavior, prompt-specific orchestration details |
| `backend/` identity/access | Trusted principal and active tenant context, role checks, resource authorization | Trusting caller-supplied tenant identity |
| `backend/` financial domain | Workspace, membership, source, import, account/category, actual, budget, period, variance and report rules | AI-created source facts |
| `backend/` ingestion | File validation, parsing, row-level issues, idempotent import and transaction coordination | Treating filenames or client metadata as trusted |
| `backend/` persistence | Repositories/queries, transactions, migrations, tenant-aware constraints | Cross-domain policy hidden only in UI |
| `ai-engine/` internal package | Typed AI use cases, prompt assembly, scoped retrieval requests, tool allowlisting, provider adapter, output validation | Authentication, tenant selection, unrestricted SQL/tools, authoritative financial writes |
| PostgreSQL + pgvector | Durable relational records and tenant-scoped embeddings/index data | Implicit authorization without query scoping and application policy |

Keep modules within the monolith and communicate through explicit interfaces. Avoid circular imports and cross-module table access where a domain interface can express the operation. The AI package should be installable for reuse and testing but is imported into the backend runtime.

## API contracts

The following are logical contract shapes, not finalized URL/version commitments. Every protected request derives principal and tenant membership from authenticated server-side context. Never authorize based on a body or query `tenant_id`.

| Operation | Example contract | Authorization and behavior |
|---|---|---|
| Workspace context | `GET /api/workspaces/current` → workspace identity and caller role | Authenticated member; return only current authorized workspace context |
| Upload | `POST /api/financial-imports` multipart file + agreed source metadata → `{import_id, status}` | Admin/Analyst; enforce file and tenant limits; return operation ID, not raw file content |
| Import status | `GET /api/financial-imports/{id}` → counts, status, safe row issues | Same tenant and authorized role; no cross-tenant existence leak |
| Performance | `GET /api/performance?period=...` → labeled actual/budget/variance values | Tenant-scoped; response includes currency, period and units; role-based read access |
| Investigate variance | `POST /api/variances/{id}/investigations` → `{investigation_id, status}`; result read via scoped operation | Admin/Analyst; backend checks variance access, assembles scoped evidence, calls `ai-engine`, validates result |
| Reports | `POST /api/reports` → draft ID/status; `GET /api/reports/{id}`; authorized export operation | Admin/Analyst create; read/export policy per Product; reauthorize every retrieval/export |
| Team | `GET/POST /api/workspaces/current/members`; role update/revoke operation | Admin only; validate role transitions and attribute changes |

Use typed request/response schemas, explicit validation errors, stable identifiers, and consistent safe error envelopes. Apply size/time limits and pagination to potentially large operations. Avoid returning raw stack traces, provider details, or sensitive records in errors. Final endpoint paths, versioning, pagination, and asynchronous job mechanics remain implementation decisions.

## Data model and relationships

```mermaid
erDiagram
    USER ||--o{ MEMBERSHIP : has
    WORKSPACE ||--o{ MEMBERSHIP : includes
    WORKSPACE ||--o{ DATA_SOURCE : owns
    DATA_SOURCE ||--o{ IMPORT_BATCH : produces
    WORKSPACE ||--o{ ACCOUNT : owns
    WORKSPACE ||--o{ FINANCIAL_RECORD : owns
    ACCOUNT ||--o{ FINANCIAL_RECORD : categorizes
    IMPORT_BATCH ||--o{ FINANCIAL_RECORD : imports
    WORKSPACE ||--o{ BUDGET_ENTRY : owns
    ACCOUNT ||--o{ BUDGET_ENTRY : budgets
    WORKSPACE ||--o{ REPORT : owns
    USER ||--o{ REPORT : creates
    WORKSPACE ||--o{ AUDIT_EVENT : records
    USER ||--o{ AUDIT_EVENT : acts
    WORKSPACE ||--o{ KNOWLEDGE_CHUNK : indexes
    DATA_SOURCE ||--o{ KNOWLEDGE_CHUNK : derives

    USER {
        uuid id PK
    }
    WORKSPACE {
        uuid id PK
        string name
    }
    MEMBERSHIP {
        uuid workspace_id PK,FK
        uuid user_id PK,FK
        string role
        string status
    }
    DATA_SOURCE {
        uuid workspace_id PK,FK
        uuid id PK
        string source_type
        string status
    }
    IMPORT_BATCH {
        uuid workspace_id PK,FK
        uuid id PK
        uuid source_id FK
        string status
        int accepted_count
        int rejected_count
    }
    ACCOUNT {
        uuid workspace_id PK,FK
        uuid id PK
        string code
        string name
    }
    FINANCIAL_RECORD {
        uuid workspace_id PK,FK
        uuid id PK
        uuid import_id FK
        uuid account_id FK
        date period
        decimal amount
        string currency
    }
    BUDGET_ENTRY {
        uuid workspace_id PK,FK
        uuid id PK
        uuid account_id FK
        date period
        decimal amount
        string currency
    }
    REPORT {
        uuid workspace_id PK,FK
        uuid id PK
        uuid created_by FK
        string status
    }
    AUDIT_EVENT {
        uuid workspace_id PK,FK
        uuid id PK
        uuid actor_id FK
        string action
        datetime occurred_at
    }
    KNOWLEDGE_CHUNK {
        uuid workspace_id PK,FK
        uuid id PK
        uuid source_id FK
        vector embedding
    }
```

This ERD is a logical starting point. Final columns, retention, identity-provider fields, and report content storage must be decided during implementation. Use decimal-safe amounts and an agreed database `NUMERIC(p,s)` precision; do not store money in binary floating point. Store currency, period, sign convention, and source provenance explicitly.

### Tenant integrity constraints

- Every tenant-owned row carries `workspace_id` (tenant ID) and every repository operation scopes by it.
- Use composite keys/foreign keys such as `(workspace_id, account_id)` and `(workspace_id, import_id)` so a row cannot reference another tenant's account or import.
- Uniqueness constraints for tenant data include `workspace_id`; global identifiers do not replace tenant scoping.
- Membership binds a user to a workspace and role. Workspace membership is checked server-side for every protected operation.
- Vector retrieval filters by workspace and authorized source before similarity ranking; vector metadata is not an authorization substitute.
- Consider PostgreSQL row-level security as defense in depth only if transaction context and connection pooling are safely designed and tested. Application authorization and scoped queries remain required.

## Financial ingestion flow

1. Authenticated Admin/Analyst submits a file and an idempotency token to the backend.
2. Backend authenticates the principal, resolves the active workspace from trusted membership, and authorizes upload.
3. Ingestion enforces configured byte/row limits, file allowlist, content inspection, safe temporary handling, and parser constraints; client MIME type and filename are not trusted.
4. Parser validates encoding, schema, dates, currencies, account references, and decimal amounts. It returns typed rows and safe row-level issues; no AI model parses authoritative financial values.
5. Backend presents a validation summary. On confirmation, it persists the import batch and accepted rows transactionally with tenant-scoped foreign keys and duplicate protection. Rejected rows remain excluded from authoritative records.
6. Backend records actor, workspace, source, counts, status, and safe provenance. Raw file retention/deletion follows the approved retention policy.

## AI execution and retrieval flow

1. Backend authenticates and authorizes the caller, then loads the requested variance and its tenant-scoped source records.
2. Backend constructs a narrow typed investigation request containing only necessary, authorized, minimized evidence and stable source references.
3. The internal `ai-engine` validates request schema, applies bounded prompt/context limits, and retrieves only from a repository interface that enforces workspace and source scope.
4. LangGraph executes an explicit bounded workflow. Available tools are allowlisted, read-only, purpose-specific operations; no arbitrary SQL, shell, or unrestricted network tool is available.
5. Gemini output is treated as untrusted. The package validates structure and evidence references; backend rechecks referenced records against caller authorization before returning a result.
6. UI presents evidence separately from interpretation and communicates missing evidence or provider failure. AI output never updates authoritative financial records; any persisted investigation is labeled generated content and attributable to its request.

## Operational shape and open decisions

The intended deployment shape is one frontend, one backend application, PostgreSQL/pgvector, and the backend's internal AI package with a Gemini provider connection. Docker may package local or deployment components as approved. This document does not prescribe a message broker, separate AI service, vector service, cache, or orchestration platform.

Resolve during implementation planning: authentication provider and session strategy; upload formats/limits; file retention; precise data model and numeric precision; report export format; AI model/configuration and evaluation set; deployment topology, backups, and recovery objectives. Do not infer regulatory compliance or production availability targets from this document.
