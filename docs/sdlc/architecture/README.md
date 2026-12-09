# Architecture

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
## Overview

### ARCH-OVERVIEW · approved · source: architecture:summary

Test-demo-mobile is a self-serve web app where a signed-in student pastes transcript text, selects source/target languages, and receives an OpenAI machine translation they can read, copy, download as plain text, and save privately to account history.

Architecture v1, status approved. Built on the approved stack: React 19 SPA frontend, FastAPI 0.115 Python backend, PostgreSQL 16, all on AWS. Frontend and API run on separate origins, so authentication uses server-side sessions with an opaque Bearer token rather than cookies (cross-origin cookie limitations avoided). OpenAI performs translation; SendGrid sends sign-up confirmation and password-reset emails. Transcript text is treated as personal data: sent only to OpenAI for translation, saved per account, and deletable by the owner.

### COMP-web · approved · source: architecture:components:web

React 19 single-page app is the student-facing client: sign-up/login, a translation workspace with language selectors, on-screen results with copy/download, and private saved-history browsing and delete.

Component: web (React SPA, React 19). Responsibilities: sign-up/login, translation workspace with language selectors, on-screen result with copy and plain-document download, private saved-history browsing/delete. Stores the opaque session token client-side and sends it as an Authorization: Bearer header on every API call.

### COMP-api · approved · source: architecture:components:api

FastAPI backend is a thin API layer handling accounts, sessions, OpenAI orchestration, history persistence, ownership enforcement, and SendGrid triggers.

Component: api (FastAPI Backend, FastAPI 0.115). Responsibilities: account sign-up/login, server-side session issue/validate/revoke, orchestrates OpenAI translation calls, persists and returns per-account translation history, enforces per-owner access control, and triggers SendGrid emails.

### COMP-db · approved · source: architecture:components:db

PostgreSQL 16 stores accounts, sessions, and saved translations, enforcing per-user ownership for private history.

Component: db (PostgreSQL Database, PostgreSQL 16). Stores accounts with hashed passwords, opaque sessions with expiry, and saved translations scoped per user. Enforces per-user ownership so private history and deletes are scoped to the owner.

### COMP-openai · approved · source: architecture:components:openai

OpenAI is the third-party machine-translation service that converts pasted transcript text into the chosen target language.

Component: openai (OpenAI Translation Service, OpenAI SaaS). Translates wording only, across a wide range of language pairs. External dependency invoked by the API during the translate critical path.

### COMP-sendgrid · approved · source: architecture:components:sendgrid

SendGrid sends sign-up confirmation and password-reset emails without the project running its own mail server.

Component: sendgrid (SendGrid Email Service, SendGrid SaaS). Sends transactional emails: sign-up confirmation and password-reset. Invoked by the API's auth endpoints.

### CP-translate · approved · source: architecture:critical_paths:Translate transcript text

Core workflow: a signed-in student submits transcript text plus source/target language; the API validates, calls OpenAI, and on success saves and returns the translation.

A signed-in student submits transcript text with a source and target language. The API validates input and language choices, calls OpenAI, and on success saves the translation to the student's history and returns it. On service error or missing API key, nothing is saved and a clear retry message is returned.

### CP-signin · approved · source: architecture:critical_paths:Sign in with email and password

A registered student signs in with email and password; on success the API issues a server-side session and returns an opaque token.

A registered student submits credentials. The API verifies the email and bcrypt-hashed password, and on success creates a server-side session row and returns an opaque token in the response body. Failed login returns a generic invalid-credentials message (does not reveal whether the email exists).

### CP-history · approved · source: architecture:critical_paths:Browse and delete private history

A signed-in student lists, opens, or deletes their saved translations, with every query scoped to the authenticated user.

A signed-in student lists their saved translations and may open or delete one. Every query is scoped to the authenticated user's id so no student can access another's data.

### DATA-MODEL · approved · source: architecture:entities

Four entities back the system: users, sessions, password_reset_tokens, and translations, all keyed to per-user ownership.

users: id, email, password_hash, email_verified, created_at. sessions: id, user_id, token, expires_at, created_at. password_reset_tokens: id, user_id, token, expires_at, used_at. translations: id, user_id, source_language, target_language, source_text, translated_text, created_at. Sessions, reset tokens, and translations are all scoped by user_id to enforce per-owner access.

### API-auth-endpoints · approved · source: architecture:endpoints:auth

Five auth endpoints cover sign-up, login, logout, and password reset request/confirm.

POST /auth/signup - create an account with a valid email and a password meeting requirements, store the password hashed, send a confirmation email via SendGrid, and sign the student in by returning an opaque session token; rejects duplicate emails and invalid input. POST /auth/login - verify email and password; on success create a server-side session and return the opaque token in the body; on failure return a generic invalid-credentials message. POST /auth/logout - revoke the current session server-side so the token can no longer access protected routes. POST /auth/password-reset/request - send a password-reset email via SendGrid for the given address if an account exists; always responds the same way to avoid revealing registration. POST /auth/password-reset/confirm - set a new password using a valid reset token and store it hashed.

### API-translation-endpoints · approved · source: architecture:endpoints:translations

Five translation endpoints cover creating, listing, viewing, downloading, and deleting saved translations, all owner-scoped.

POST /translations - translate pasted transcript text from source to target language via OpenAI and, on success, save it to the student's history and return the result; validates non-empty text and both languages chosen, warns when source equals target, and fails safely with a retry message if OpenAI errors or no API key is configured. GET /translations - list the authenticated student's saved translations with languages and date, scoped to the owner only. GET /translations/{id} - return a single saved translation's source text and translated result for the owner, for re-reading, copying, or downloading. GET /translations/{id}/document - return the translated text as a plain text document (text/plain attachment) clearly marked as an uncertified machine translation. DELETE /translations/{id} - delete one of the student's saved translations after confirmation so it no longer appears in history; scoped to the owner.

### DEPLOY-TOPOLOGY · approved · source: architecture:deployment_nodes

The SPA is statically hosted on S3/CloudFront, the API runs as a containerized FastAPI service on AWS App Runner, and PostgreSQL runs on AWS RDS; OpenAI and SendGrid are external HTTPS dependencies.

SPA Hosting: AWS S3 + CloudFront, static React 19 build. API Service: AWS App Runner, FastAPI 0.115 on Python 3.12 (container). Database: AWS RDS for PostgreSQL 16. OpenAI: OpenAI API (SaaS), external HTTPS. SendGrid: SendGrid API (SaaS), external HTTPS.

**Related:** COMP-web, COMP-api, COMP-db, COMP-openai, COMP-sendgrid

### TECH-frontend · approved · source: architecture:technology_decisions:Frontend

React 19 was chosen for the single-page translation workspace over Vue and Svelte.

Decision: React 19 (alternatives considered: Vue, Svelte). Drives the single-page workspace where the student pastes text, selects languages, and sees the translation appear without a reload, plus history browsing and delete, all as client-side state. Served as a static build from S3/CloudFront and talks to the API via Bearer token read from VITE_API_BASE_URL.

**Related:** COMP-web

### TECH-backend · approved · source: architecture:technology_decisions:Backend

FastAPI 0.115 was chosen over Flask and Django as a thin API layer with straightforward OpenAI/SendGrid integration.

Decision: FastAPI 0.115 (alternatives considered: Flask, Django). A thin API layer that validates input, manages opaque server-side sessions, orchestrates OpenAI translation calls, and persists per-account history. Python makes the OpenAI and SendGrid integrations straightforward.

**Related:** COMP-api

### TECH-database · approved · source: architecture:technology_decisions:Database

PostgreSQL 16 was chosen over MySQL and SQLite for clean per-user data ownership and encryption at rest.

Decision: PostgreSQL 16 (alternatives considered: MySQL, SQLite). Stores accounts, sessions, and saved translations with clean per-user ownership so private history and reliable deletes work exactly as required. Storage encryption at rest protects personal transcript text.

**Related:** COMP-db

### TECH-cloud · approved · source: architecture:technology_decisions:Cloud

AWS was chosen over Google Cloud and Azure to host the SPA, API container, and database together with data-residency and encryption controls.

Decision: AWS (alternatives considered: Google Cloud, Azure). Runs the static SPA (S3/CloudFront), the FastAPI container (App Runner), and PostgreSQL (RDS) together, with data-residency and encryption controls that keep personal transcript data private. Starts small and free-tier friendly, and can grow if usage rises.

**Related:** DEPLOY-TOPOLOGY
<!-- sdlc:auto:end narrative -->

<!-- sdlc:auto:start building-blocks -->
## Building Block View

| ID | Name | Technology | Responsibility | Depends on |
|---|---|---|---|---|
| web | React SPA | React 19 | Student-facing single-page app: sign-up/login, translation workspace with language selectors, on-screen result with copy and plain-document download, and private saved-history browsing/delete. Stores the opaque session token and sends it as Authorization: Bearer on every API call. | api |
| api | FastAPI Backend | FastAPI 0.115 | Thin API layer: account sign-up/login, server-side session issue/validate/revoke, orchestrates OpenAI translation calls, persists and returns per-account translation history, enforces per-owner access, and triggers SendGrid emails. | db, openai, sendgrid |
| db | PostgreSQL Database | PostgreSQL 16 | Stores accounts (hashed passwords), opaque sessions with expiry, and saved translations scoped per user. Enforces per-user ownership for private history. | — |
| openai | OpenAI Translation Service | OpenAI (SaaS) | Third-party machine-translation service that turns pasted transcript text into the chosen target language across a wide range of language pairs. Translates wording only. | — |
| sendgrid | SendGrid Email Service | SendGrid (SaaS) | Sends sign-up confirmation and password-reset emails reliably without running a mail server. | — |

```mermaid
graph TD
  c_web["React SPA"]
  c_api["FastAPI Backend"]
  c_db["PostgreSQL Database"]
  c_openai["OpenAI Translation Service"]
  c_sendgrid["SendGrid Email Service"]
  c_web --> c_api
  c_api --> c_db
  c_api --> c_openai
  c_api --> c_sendgrid
```
<!-- sdlc:auto:end building-blocks -->

<!-- sdlc:auto:start runtime -->
## Runtime View

### Translate transcript text

A signed-in student submits transcript text with a source and target language. The API validates input and language choices, calls OpenAI, and on success saves the translation to the student's history and returns it. On service error or missing API key, nothing is saved and a clear retry message is returned.

- **Components:** web, api, openai, db
- **Modules:** translation_router, translation_service, openai_client, history_repository
- **Key functions:** create_translation(user_id, source_text, source_lang, target_lang), call_openai_translate(text, source_lang, target_lang), save_translation(user_id, record)

```mermaid
sequenceDiagram
  participant S as Student
  participant W as React SPA
  participant A as FastAPI
  participant O as OpenAI
  participant D as PostgreSQL
  S->>W: Paste text, pick languages, Translate
  W->>A: POST /translations (Bearer token)
  A->>A: Validate session, non-empty text, both langs, not same
  A->>O: Translate request
  alt Service OK
    O-->>A: Translated text
    A->>D: Save translation for user
    A-->>W: 201 translated result
    W-->>S: Show result - copy and download
  else Service error or missing key
    O-->>A: Error
    A-->>W: 502 could not complete - retry
    W-->>S: Show error message
  end
```

### Sign in with email and password

A registered student submits credentials. The API verifies the email and bcrypt-hashed password, and on success creates a server-side session row and returns an opaque token in the body. Failed login returns a generic invalid-credentials message.

- **Components:** web, api, db
- **Modules:** auth_router, auth_service, session_repository, password_hasher
- **Key functions:** login(email, password), verify_password(password, hash), create_session(user_id)

```mermaid
sequenceDiagram
  participant S as Student
  participant W as React SPA
  participant A as FastAPI
  participant D as PostgreSQL
  S->>W: Enter email and password
  W->>A: POST /auth/login
  A->>D: Fetch user by email
  A->>A: Verify bcrypt hash
  alt Valid
    A->>D: Insert session with expiry
    A-->>W: 200 opaque token in body
    W->>W: Store token, go to workspace
  else Invalid
    A-->>W: 401 generic invalid credentials
  end
```

### Browse and delete private history

A signed-in student lists their saved translations and may open or delete one. Every query is scoped to the authenticated user's id so no student can access another's data.

- **Components:** web, api, db
- **Modules:** history_router, history_repository, session_guard
- **Key functions:** list_translations(user_id), get_translation(user_id, id), delete_translation(user_id, id)

```mermaid
sequenceDiagram
  participant S as Student
  participant W as React SPA
  participant A as FastAPI
  participant D as PostgreSQL
  S->>W: Open history
  W->>A: GET /translations (Bearer token)
  A->>A: Validate session, resolve user_id
  A->>D: Select translations where user_id matches
  D-->>A: Owned records only
  A-->>W: 200 list
  S->>W: Delete one and confirm
  W->>A: DELETE /translations/{id}
  A->>D: Delete where id and user_id match
  A-->>W: 204 removed
```
<!-- sdlc:auto:end runtime -->

<!-- sdlc:auto:start deployment-view -->
## Deployment View

| Name | Service | Runtime | Scaling | Environment |
|---|---|---|---|---|
| SPA Hosting | AWS S3 + CloudFront | Static React 19 build | CDN edge, serverless | dev |
| API Service | AWS App Runner | FastAPI 0.115 on Python 3.12 (container) | 1 instance, auto-scale on request volume | dev |
| Database | AWS RDS for PostgreSQL 16 | PostgreSQL 16 | Single instance, storage encryption at rest enabled | dev |
| OpenAI | OpenAI API (SaaS) | External HTTPS | Managed by provider | dev |
| SendGrid | SendGrid API (SaaS) | External HTTPS | Managed by provider | dev |

| Source | Target | Protocol |
|---|---|---|
| SPA Hosting | API Service | HTTPS |
| API Service | Database | TLS (PostgreSQL wire) |
| API Service | OpenAI | HTTPS |
| API Service | SendGrid | HTTPS |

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
<!-- sdlc:auto:end deployment-view -->

<!-- sdlc:auto:start decisions -->
## Architecture Decisions

| Layer | Choice | ADR |
|---|---|---|
| Frontend | React 19 | [ADR-0001](adr/frontend.md) |
| Backend | FastAPI 0.115 | [ADR-0002](adr/backend.md) |
| Database | PostgreSQL 16 | [ADR-0003](adr/database.md) |
| Cloud | AWS | [ADR-0004](adr/cloud.md) |
<!-- sdlc:auto:end decisions -->

<!-- sdlc:auto:start links -->
## Related Documents

- [Data Model](data-model.md)
- [API Specification](api/openapi.yaml)
- [Architecture Decision Records](adr/README.md)
<!-- sdlc:auto:end links -->
