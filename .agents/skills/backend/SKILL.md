---
name: backend
description: Implement approved FinSight AI API and data features with FastAPI, PostgreSQL, and tenant-aware authorization.
---

# Backend engineering

## When to use

Use for FastAPI endpoints, business rules, persistence, migrations, and backend integrations.

## Minimal workflow

1. Read `AGENTS.md`, approved criteria, and the relevant routes, services, schemas, and data models.
2. Trace existing authentication, authorization, tenant context, transaction, and error-handling patterns.
3. Implement the narrowest typed change; validate inputs at the boundary and enforce policy server-side.
4. Add or update focused tests for success, invalid input, forbidden access, and tenant isolation as applicable.
5. Run targeted backend checks and inspect the diff for data or authorization risks.

## Best practices

- Derive identity and tenant context from trusted authentication, not request-supplied tenant IDs.
- Apply tenant filters to every relevant query and mutation; deny by default.
- Use database constraints and transactions to preserve invariants.
- Represent money with Python `Decimal` and database `NUMERIC`; define precision and rounding explicitly.
- Keep API schemas separate from persistence models where needed; return only authorized fields.
- Avoid logging secrets, credentials, or unnecessary financial and personal data.

## Required verification

- Test validation, authentication, role checks, and cross-tenant access denial.
- Verify migrations and queries preserve tenant scoping and financial precision.
- Run relevant formatter, type, lint, and backend test checks; report unavailable checks.
