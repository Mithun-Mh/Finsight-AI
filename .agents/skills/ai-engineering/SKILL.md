---
name: ai-engineering
description: Build or maintain FinSight AI's installable AI engine with Gemini, LangGraph, retrieval, and controlled tools.
---

# AI engineering

## When to use

Use for the `ai-engine` package, LLM workflows, retrieval, document processing, and AI tool integrations.

## Minimal workflow

1. Read `AGENTS.md`, approved criteria, and relevant package interfaces and workflows.
2. Define trusted inputs, tenant scope, allowed data sources, tool permissions, and failure behavior.
3. Implement the smallest package-level change with typed inputs and outputs and explicit boundaries.
4. Add focused tests using deterministic fakes or fixtures for model and provider calls.
5. Run targeted package checks and inspect prompts, logs, and outputs for sensitive data or unsafe capabilities.

## Best practices

- Treat prompts, retrieved documents, model responses, and tool arguments as untrusted data.
- Enforce tenant filtering before retrieval and authorize each tool call using server-side identity and policy.
- Allowlist narrow tool operations; never expose arbitrary SQL, shell, or unrestricted network access.
- Validate and constrain model output before it affects business logic or persistent data.
- Keep provider credentials server-side; use bounded timeouts, retries, token limits, and safe error handling.
- Make workflows observable without recording secrets or unnecessary customer content.

## Required verification

- Test malformed or adversarial content, invalid tool arguments, unauthorized access, and tenant isolation.
- Test provider failures and output validation without relying on live model calls.
- Verify package install/build and relevant type, lint, and test checks when available.
