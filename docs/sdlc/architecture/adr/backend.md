<!-- sdlc:auto:start adr -->
# ADR-0002: Use FastAPI 0.115 for Backend

Status: Accepted  
Date: 2026-12-09

## Context and Problem Statement

Which Backend technology does the project use? Decided in architecture v1.

## Considered Options

- FastAPI 0.115
- Flask
- Django

## Decision Outcome

Chosen option: FastAPI 0.115, because A thin API layer that validates input, manages opaque server-side sessions, orchestrates OpenAI translation calls, and persists per-account history. Python makes the OpenAI and SendGrid integrations straightforward.

## Consequences

Minimal batteries-included tooling versus Django, but that suits this small, mostly API-shaped service.
<!-- sdlc:auto:end adr -->