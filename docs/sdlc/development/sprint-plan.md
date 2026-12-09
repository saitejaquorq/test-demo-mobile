# Sprint Plan

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start sprints -->
## Sprint 1: Sprint 1

Account creation, login, logout/session expiry, and transcript text entry

Capacity: 20 points · Committed: 18

| Key | Type | Title | Points | Role | Depends on |
|---|---|---|---|---|---|
| US-001 | Story | Sign up with email and password | 8 | backend-agent | — |
| ↳ US-001-T1 | Task | Add users table migration with hashed password column | — | backend-agent | — |
| ↳ US-001-T2 | Task | Implement POST /auth/signup endpoint | — | backend-agent | — |
| ↳ US-001-T3 | Task | Build sign-up form with inline validation | — | frontend-agent | — |
| US-002 | Story | Log in to an existing account | 3 | backend-agent | US-001 |
| US-003 | Story | Log out and session expiry | 5 | backend-agent | US-002 |
| US-004 | Story | Enter transcript text to translate | 2 | frontend-agent | US-002 |

## Sprint 2: Sprint 2

Language selection, OpenAI translation, on-screen result, and saving to history

Capacity: 20 points · Committed: 19

| Key | Type | Title | Points | Role | Depends on |
|---|---|---|---|---|---|
| US-005 | Story | Select source and target languages | 3 | frontend-agent | US-004 |
| US-006 | Story | Receive a machine translation of the transcript text | 8 | integration-agent | US-004, US-005 |
| ↳ US-006-T1 | Task | Implement OpenAI translation client wrapper | — | integration-agent | — |
| ↳ US-006-T2 | Task | Implement POST /translations endpoint | — | backend-agent | — |
| ↳ US-006-T3 | Task | Wire frontend translate action with loading and error states | — | frontend-agent | — |
| US-008 | Story | Read and copy the translated text on screen | 3 | frontend-agent | US-006 |
| US-010 | Story | Save translations to account history | 5 | backend-agent | US-006 |

## Sprint 3: Sprint 3

Revisit, delete, document download, privacy enforcement, and free-to-use verification

Capacity: 20 points · Committed: 17

| Key | Type | Title | Points | Role | Depends on |
|---|---|---|---|---|---|
| US-007 | Story | Use the app free of charge | 1 | qa-agent | US-001, US-006, US-009, US-012 |
| US-009 | Story | Download the translation as a plain document | 5 | backend-agent | US-006, US-008 |
| US-011 | Story | Revisit a previously saved translation | 3 | frontend-agent | US-010 |
| US-012 | Story | Delete a saved translation | 3 | backend-agent | US-010 |
| US-013 | Story | Keep saved translations private to my account | 5 | security-agent | US-010, US-003 |

## Unscheduled

_Nothing unscheduled._
<!-- sdlc:auto:end sprints -->
