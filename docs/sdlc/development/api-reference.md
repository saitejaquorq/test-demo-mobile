# API Reference

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start endpoints -->
| Method | Path | Handler | Source | Summary |
|---|---|---|---|---|
| POST | /auth/login | login | `backend/app/auth.py:213` | — |
| POST | /auth/logout | logout | `backend/app/routers/auth.py:68` | — |
| GET | /auth/me | me | `backend/app/auth.py:231` | — |
| POST | /auth/signup | signup | `backend/app/routers/auth.py:46` | — |
| GET | /health | health | `backend/app/main.py:89` | Liveness probe, and the only route here that is not a stub. |
| GET | /translations | list_translations | `backend/app/routers/translations.py:63` | — |
| POST | /translations | create_translation | `backend/app/routers/translations.py:77` | — |
<!-- sdlc:auto:end endpoints -->

<!-- sdlc:auto:start drift -->
**Designed but missing:**

- DELETE /translations/{id}
- GET /translations/{id}
- GET /translations/{id}/document
- POST /auth/password-reset/confirm
- POST /auth/password-reset/request

**Code only:**

- GET /auth/me
<!-- sdlc:auto:end drift -->

<!-- sdlc:auto:start source -->
Generated from commit `d96a9e6`
<!-- sdlc:auto:end source -->
