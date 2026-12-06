# FinSight AI

Secure multi-tenant financial intelligence SaaS.

## Technology stack

- Frontend: Next.js and TypeScript
- Backend: FastAPI and PostgreSQL with pgvector
- AI: Gemini and LangGraph
- Packaging and deployment: installable `ai-engine` package and Docker

## Architecture

FinSight AI is a modular monolith with separate frontend, backend, and installable `ai-engine` package components. Application code and setup instructions will be added as the project is approved and developed.

## Development

See [AGENTS.md](AGENTS.md) for engineering, security, and repository workflow requirements.

### Local prerequisites

- Node.js 22.12 or newer in the 22.x line and pnpm 10.29.3 for the frontend.
- Python 3.12 or 3.13 and uv for the backend and internal `ai-engine` package.
- Docker Compose for PostgreSQL 18 with pgvector.

Copy `.env.example` to `.env` for local database settings. Install the JavaScript workspace with `corepack pnpm install`, then run `corepack pnpm --dir frontend dev`. Sync Python dependencies with `uv sync --package finsight-backend`, start the API with `uv run --package finsight-backend uvicorn finsight_backend.main:app --app-dir backend/src --reload`, and start PostgreSQL with `docker compose up -d db`.

Health checks are available at `http://localhost:3000/api/health` and `http://localhost:8000/health`. Run the minimal startup checks with `corepack pnpm --dir frontend test:startup` and `uv run --package finsight-backend pytest`.
