<!-- sdlc:auto:start adr -->
# ADR-0004: Use AWS for Cloud

Status: Accepted  
Date: 2026-12-09

## Context and Problem Statement

Which Cloud technology does the project use? Decided in architecture v1.

## Considered Options

- AWS
- Google Cloud
- Azure

## Decision Outcome

Chosen option: AWS, because Runs the static SPA (S3/CloudFront), the FastAPI container (App Runner), and PostgreSQL (RDS) together, with data-residency and encryption controls that keep personal transcript data private. Starts small and free-tier friendly, and can grow if usage rises.

## Consequences

Two-origin hosting requires the Bearer-token session design instead of cookies, which this architecture adopts throughout.
<!-- sdlc:auto:end adr -->