# Traceability Matrix

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start legend -->
Built from recorded links, not written by a model: requirement key → plan item (`source_stable_key`) → development ticket (`stable_key`) → the ticket's test steps → the last live deployment that started after the work finished. **AC tests** counts the story's acceptance criteria that have a test case, and those whose test cases all passed in the latest finished E2E run. **Tests** counts the tests written for the story, and **Result** how many last passed, how many failed and when, as of this page's generation; the Documentation tab shows them live.
<!-- sdlc:auto:end legend -->

<!-- sdlc:auto:start matrix -->
| Requirement | Epic | Title | Plan items | Sprint | Design | Code | Commits | Ticket | Test step | Tests | Result | AC tests | Deployed |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| US-001 | EPIC-001 | Sign up with email and password | US-001, US-001-T1, US-001-T2, US-001-T3 | 1 | POST /auth/signup, api, db, users, web | .env.example, README.md, backend/alembic/versions/0002_users_signup.py, backend/app/email.py, backend/app/errors.py +32 more | a1dfd5f | delivered | succeeded | 0 | No tests | 0/3 tested · 0/3 passing | — |
| US-002 | EPIC-001 | Log in to an existing account | US-002 | 1 | POST /auth/login, api, db, sessions, users | backend/alembic/versions/0003_sessions.py, backend/app/auth.py, backend/app/errors.py, backend/app/models.py, backend/tests/integration/test_us002_login.py +5 more | 630cc95 | delivered | succeeded | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-003 | EPIC-001 | Log out and session expiry | US-003 | 1 | POST /auth/logout, api, db, sessions | .env.example, README.md, backend/alembic/versions/0004_session_expiry.py, backend/app/auth.py, backend/app/errors.py +10 more | 1cddf92 | delivered | succeeded | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-004 | EPIC-002 | Enter transcript text to translate | US-004 | 1 | web | backend/tests/integration/test_us004_translation.py, frontend/src/screens/Translate.test.tsx | 2c88ce4 | delivered | succeeded | 0 | No tests | 0/3 tested · 0/3 passing | — |
| US-005 | EPIC-002 | Select source and target languages | US-005 | 2 | web | backend/tests/integration/test_us005_language_selection.py, frontend/src/screens/Translate.test.tsx | 90bbbbe | delivered | succeeded | 0 | No tests | 0/3 tested · 0/3 passing | — |
| US-006 | EPIC-002 | Receive a machine translation of the transcript text | US-006, US-006-T1, US-006-T2, US-006-T3 | 2 | POST /translations, api, openai, translations, web | .env.example, README.md, backend/app/errors.py, backend/app/main.py, backend/app/models.py +9 more | b81bd86 | delivered | succeeded | 0 | No tests | 0/4 tested · 0/4 passing | — |
| US-007 | EPIC-002 | Use the app free of charge | US-007 | 3 | — | — | — | not started | not run | 0 | No tests | 0/1 tested · 0/1 passing | — |
| US-008 | EPIC-003 | Read and copy the translated text on screen | US-008 | 2 | web | backend/tests/integration/test_us008_transcript_display.py, frontend/src/screens/Translate.test.tsx, frontend/src/screens/TranslationDetail.test.tsx | 231345d | delivered | succeeded | 0 | No tests | 0/3 tested · 0/3 passing | — |
| US-009 | EPIC-003 | Download the translation as a plain document | US-009 | 3 | GET /translations/{id}/document, api, translations, web | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-010 | EPIC-004 | Save translations to account history | US-010 | 2 | GET /translations, POST /translations, api, db, translations | backend/app/models.py, backend/app/routers/translations.py, backend/tests/integration/test_us010_history.py, backend/tests/unit/test_translations_service.py, frontend/src/screens/History.test.tsx +2 more | 5ac9e59 | delivered | succeeded | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-011 | EPIC-004 | Revisit a previously saved translation | US-011 | 3 | GET /translations/{id}, api, translations, web | — | — | not started | not run | 0 | No tests | 0/1 tested · 0/1 passing | — |
| US-012 | EPIC-004 | Delete a saved translation | US-012 | 3 | DELETE /translations/{id}, api, db, translations | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-013 | EPIC-004 | Keep saved translations private to my account | US-013 | 3 | DELETE /translations/{id}, GET /translations, GET /translations/{id}, api, db, sessions, translations | — | — | not started | not run | 0 | No tests | 0/3 tested · 0/3 passing | — |
<!-- sdlc:auto:end matrix -->
