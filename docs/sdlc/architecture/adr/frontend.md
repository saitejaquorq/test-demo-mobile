<!-- sdlc:auto:start adr -->
# ADR-0001: Use React 19 for Frontend

Status: Accepted  
Date: 2026-12-09

## Context and Problem Statement

Which Frontend technology does the project use? Decided in architecture v1.

## Considered Options

- React 19
- Vue
- Svelte

## Decision Outcome

Chosen option: React 19, because Drives the single-page workspace where the student pastes text, selects languages, and sees the translation appear without a reload, plus history browsing and delete -- all client-side state. Served as a static build from S3/CloudFront and talks to the API via Bearer token read from VITE_API_BASE_URL.

## Consequences

A SPA needs client-side routing and token handling, but keeps the interactive paste-and-wait flow smooth and easy to maintain.
<!-- sdlc:auto:end adr -->