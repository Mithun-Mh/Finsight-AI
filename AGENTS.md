# FinSight AI Repository Guidance

## Product

Secure multi-tenant financial intelligence SaaS.

## Stack

Next.js, TypeScript, FastAPI, PostgreSQL, pgvector, Gemini, LangGraph, and Docker.

## Architecture

Modular monolith with separate frontend, backend, and installable `ai-engine` package.

## Engineering rules

- Follow KISS, YAGNI, DRY, and pragmatic SOLID.
- Implement only approved requirements.
- Prefer existing code and standard libraries.
- Avoid unnecessary abstractions and dependencies.
- Use strict typing and validate input.
- Use `Decimal`/`NUMERIC` for financial values.
- Enforce server-side RBAC and tenant isolation.
- Never trust client input, documents, or AI output.
- Never hardcode or expose secrets.
- Restrict AI tools and prohibit arbitrary SQL.
- Include relevant tests with every feature.
- Preserve unrelated code.
- Never bypass failing tests or security checks.
- Do not automatically push to Git or deploy.

## Codex efficiency

- Read only relevant files.
- Avoid repetitive explanations.
- Make minimal, correct changes.
- Run targeted checks.
- Report changes, test results, and blockers.

## Scope

Do not scaffold application code until explicitly approved.
