# Developer Guide

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start status -->
_Up to date._
<!-- sdlc:auto:end status -->

<!-- sdlc:auto:start source -->
Generated from commit `4d4b365` · model `claude-sonnet-5`
<!-- sdlc:auto:end source -->

<!-- sdlc:auto:start overview -->
Test-demo-mobile is a generated two-app repository: a Vite + React 19 single-page frontend containing fully approved, designed screens that currently run against seeded sample data, and a FastAPI backend that has not yet had its architecture approved, so it only ships a health check and a basic auth (login/me) flow. The backend uses SQLAlchemy models migrated with Alembic, defaults to a local SQLite file for zero-setup development, and switches to PostgreSQL via DATABASE_URL for tests and deployment. The frontend talks to the backend through a generated openapi-fetch client (npm run gen:api) and expects a bearer token issued by /auth/login for authenticated calls.
<!-- sdlc:auto:end overview -->

<!-- sdlc:auto:start prerequisites -->
- Node.js (for Vite 6 / React 19 / npm scripts)
- Python 3.12 (matches backend/Dockerfile)
- pip
- PostgreSQL 16 (required for backend tests and docker-compose; SQLite is used for local dev only)
- Docker and Docker Compose (optional, to run the Postgres service in docker-compose.yml)
<!-- sdlc:auto:end prerequisites -->

<!-- sdlc:auto:start setup -->
1. git clone <repository-url> and cd into it
2. Copy the example environment file: cp .env.example .env, and fill in any values it defines
3. cd frontend && npm install
4. cd backend && pip install -r requirements.txt
5. (Optional) Start PostgreSQL for backend tests/deployment parity: docker compose up -d db
6. Run the backend: uvicorn app.main:app --reload (applies Alembic migrations and seeds initial users on startup)
7. In a separate terminal, run the frontend: cd frontend && npm run dev
<!-- sdlc:auto:end setup -->

<!-- sdlc:auto:start run -->
| Name | Command | Description |
|---|---|---|
| frontend dev | `npm run dev` | Starts the Vite dev server for the React SPA (run from frontend/) |
| frontend build | `npm run build` | Bundles the frontend app with Vite (does not typecheck) |
| frontend preview | `npm run preview` | Serves the production build locally |
| backend dev | `uvicorn app.main:app --reload` | Runs the FastAPI app with auto-reload (run from backend/), applying migrations and seeding users on startup |
| db up | `docker compose up -d db` | Starts the PostgreSQL 16 container defined in docker-compose.yml |
| generate api client | `npm run gen:api` | Exports the backend's OpenAPI spec and regenerates frontend/src/api/schema.ts (run from frontend/, requires a backend virtualenv) |
<!-- sdlc:auto:end run -->

<!-- sdlc:auto:start structure -->
| Path | Purpose |
|---|---|
| `backend/app` | FastAPI application code: main.py entrypoint, models.py (SQLAlchemy), schemas.py (Pydantic/ApiModel), auth.py, database.py, seed.py, routers/ |
| `backend/alembic` | Alembic migration environment and versioned migration scripts that define the database schema |
| `backend/tests` | Pytest unit and integration tests (tests/integration, tests/unit) |
| `backend/scripts` | Utility scripts: export_openapi.py (OpenAPI export) and smoke.py |
| `frontend/src` | React application source: blocks/ (UI components), api/ (generated client and schema), lib/ (api, ui, icons, navigate helpers) |
| `frontend/e2e` | Playwright end-to-end acceptance tests and support fixtures |
| `.devcontainer` | Dev container configuration for a consistent local development environment |
| `.quorq` | Platform metadata (handoff.json) used by the Quorq AI SDLC platform |
<!-- sdlc:auto:end structure -->

<!-- sdlc:auto:start conventions -->
- Backend API models extend ApiModel (app/api_model.py) so JSON fields are camelCase while Python code stays snake_case
- One FastAPI router per architecture component that owns endpoints (app/routers/)
- Unimplemented routes return a typed StubResponse rather than erroring, keeping the service startable and the OpenAPI doc complete
- Database schema changes go through Alembic migrations in backend/alembic/versions/, never SQLAlchemy create_all
- Backend linted/formatted with ruff (ruff.toml); frontend linted with ESLint (eslint.config.js) and formatted with Prettier (.prettierrc)
- Frontend component tests live beside the components they test and run under Vitest with jsdom
- Frontend never calls fetch directly; all backend calls go through the generated openapi-fetch client in src/api/client.ts
- Session auth token is stored in localStorage and sent as a bearer header ahead of the shared project-id bearer
<!-- sdlc:auto:end conventions -->

<!-- sdlc:auto:start testing -->
| Name | Command | Description |
|---|---|---|
| backend tests | `pytest` | Runs backend unit/integration tests; requires a PostgreSQL database per TESTING.md (writes JUnit XML to reports/junit/pytest.xml) |
| backend lint | `ruff check .` | Lints the backend Python code |
| backend format check | `ruff format .` | Formats backend Python code with ruff |
| frontend unit tests | `npm run test` | Runs Vitest component tests under jsdom with coverage reporting |
| frontend lint | `npm run lint` | Runs ESLint over the frontend app |
| frontend e2e | `npm run test:e2e` | Runs Playwright acceptance tests from e2e/, booting the backend and a built frontend preview if E2E_BASE_URL is unset |
| install e2e browser | `npm run test:e2e:install` | Installs the Chromium browser Playwright needs before running e2e tests |
<!-- sdlc:auto:end testing -->

<!-- sdlc:auto:start troubleshooting -->
| Problem | Solution |
|---|---|
| Backend tests fail or can't connect to a database | Backend tests require PostgreSQL (see TESTING.md); start it with docker compose up -d db and set DATABASE_URL accordingly, since the default SQLite database is for local dev only |
| Frontend calls to the backend are blocked by CORS | Set ALLOWED_ORIGINS (comma-separated) to include the frontend's origin; otherwise the backend only allows http://localhost:5173 and http://127.0.0.1:5173 in development |
| npm run gen:api fails | Ensure a backend virtualenv exists at backend/.venv (or set the PYTHON env var to the interpreter to use) since the script shells into backend/ to export the OpenAPI spec |
| Backend fails to start with an error about alembic.ini | Ensure alembic.ini and the alembic/ directory are present beside backend/app; prepare_database() requires them to run migrations on startup |
| `npm run build` succeeds but the app has type errors | Run npm run typecheck (tsc --noEmit) separately, since build does not typecheck |
<!-- sdlc:auto:end troubleshooting -->
