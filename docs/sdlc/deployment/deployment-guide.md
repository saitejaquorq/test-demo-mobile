# Deployment Guide

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start how-it-deploys -->
Pushes to `main` run `.github/workflows/deploy.yml`, which builds the API image (if there is a backend) and deploys the SPA to AWS Amplify. Commits touching only `docs/sdlc/**` don't deploy. Deployments can also be started from the platform's Deployment tab.
<!-- sdlc:auto:end how-it-deploys -->

<!-- sdlc:auto:start environments -->
| Name | Service | Runtime | Scaling | Environment |
|---|---|---|---|---|
| SPA Hosting | AWS S3 + CloudFront | Static React 19 build | CDN edge, serverless | dev |
| API Service | AWS App Runner | FastAPI 0.115 on Python 3.12 (container) | 1 instance, auto-scale on request volume | dev |
| Database | AWS RDS for PostgreSQL 16 | PostgreSQL 16 | Single instance, storage encryption at rest enabled | dev |
| OpenAI | OpenAI API (SaaS) | External HTTPS | Managed by provider | dev |
| SendGrid | SendGrid API (SaaS) | External HTTPS | Managed by provider | dev |
<!-- sdlc:auto:end environments -->

<!-- sdlc:auto:start live -->
**Frontend URL:** https://pc1e6ae165ef3.dshared.amplifyapp.local

**Backend URL:** https://c1e6ae165ef3.local.awsapprunner.local

**Database:** PostgreSQL · aisdlc_c1e6ae165ef3

**Version:** 543a43f070de

**Commit:** `543a43f`

**Finished:** 2026-12-09
<!-- sdlc:auto:end live -->

<!-- sdlc:auto:start topology -->
```mermaid
graph LR
  n_SPA_Hosting["SPA Hosting<br/>AWS S3 + CloudFront"]
  n_API_Service["API Service<br/>AWS App Runner"]
  n_Database["Database<br/>AWS RDS for PostgreSQL 16"]
  n_OpenAI["OpenAI<br/>OpenAI API (SaaS)"]
  n_SendGrid["SendGrid<br/>SendGrid API (SaaS)"]
  n_SPA_Hosting -->|"HTTPS"| n_API_Service
  n_API_Service -->|"TLS (PostgreSQL wire)"| n_Database
  n_API_Service -->|"HTTPS"| n_OpenAI
  n_API_Service -->|"HTTPS"| n_SendGrid
```
<!-- sdlc:auto:end topology -->
