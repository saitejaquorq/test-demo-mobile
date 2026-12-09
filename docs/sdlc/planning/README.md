# Planning

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
### EPIC-001 · approved · source: planning:EPIC-001

Students can create an account and sign in with email and password so transcript translations are saved privately to their account.

Goal: let students sign up, log in, and have sessions that expire or end on sign-out, with passwords stored hashed; exact auth mechanism left to engineering. Assumption stated: standard email/password sign-up and login only -- no social login or other mechanisms in scope for MVP. Stories: US-001 (sign up), US-002 (log in), US-003 (log out and session expiry).

**Related:** US-001, US-002, US-003

### EPIC-002 · approved · source: planning:EPIC-002

Core capability: a signed-in student enters transcript text, picks source/target languages, and gets a machine translation from a third-party LLM/MT service (OpenAI), free of charge.

Goal: deliver typed/pasted-text translation only (no scan/PDF/photo upload or OCR); translates wording only, does not convert grades/GPA between systems; requires operator-configured API key such as OPENAI_API_KEY; app is free with no billing. OCR and grade-conversion are explicitly out of scope. Stories: US-004 (enter text), US-005 (select languages), US-006 (receive translation), US-007 (free to use).

**Related:** US-004, US-005, US-006, US-007

### EPIC-003 · approved · source: planning:EPIC-003

The translation result is shown on screen for reading and copying, with an optional plain-document download for use in applications.

Goal: present readable, copyable translated text and let students download it as a plain/simple document. Assumption stated: output is machine-translated text only -- the app does not produce certified, notarised, or officially stamped translations. Stories: US-008 (read/copy on screen), US-009 (download as plain document).

**Related:** US-008, US-009

### EPIC-004 · approved · source: planning:EPIC-004

Completed translations are saved to the student's account, viewable as private history, revisitable, and deletable by the owning student only.

Goal: persist translations with source/target languages and date to account history; keep history private per account; allow deletion. Assumption stated: transcript text is personal data; saved translations are private to each account and not shared beyond the third-party translation API. Stories: US-010 (save to history), US-011 (revisit saved translation), US-012 (delete saved translation), US-013 (keep saved translations private).

**Related:** US-010, US-011, US-012, US-013

### SPRINT-1 · approved · source: planning:Sprint 1

First sprint delivers account creation, login, logout/session expiry, and transcript text entry.

Capacity: 20 points. Goal: Account creation, login, logout/session expiry, and transcript text entry. Items planned: EPIC-001 (epic, unassigned); US-001 Sign up with email and password (8 pts, backend-agent) with tasks US-001-T1 Add users table migration with hashed password column (backend-agent), US-001-T2 Implement POST /auth/signup endpoint (backend-agent), US-001-T3 Build sign-up form with inline validation (frontend-agent); US-002 Log in to an existing account (3 pts, backend-agent); US-003 Log out and session expiry (5 pts, backend-agent); US-004 Enter transcript text to translate (2 pts, frontend-agent) is also included in this sprint's item list though its parent epic EPIC-002 is scheduled starting this sprint.

**Related:** EPIC-001, US-001, US-002, US-003, US-004

### SPRINT-2 · approved · source: planning:Sprint 2

Second sprint delivers language selection, OpenAI translation, on-screen result, and saving to history.

Capacity: 20 points. Goal: Language selection, OpenAI translation, on-screen result, and saving to history. Items planned: EPIC-002 (epic, unassigned); US-005 Select source and target languages (3 pts, frontend-agent); US-006 Receive a machine translation of the transcript text (8 pts, integration-agent) with tasks US-006-T1 Implement OpenAI translation client wrapper (integration-agent), US-006-T2 Implement POST /translations endpoint (backend-agent), US-006-T3 Wire frontend translate action with loading and error states (frontend-agent); US-007 Use the app free of charge (1 pt, qa-agent).

**Related:** EPIC-002, US-005, US-006, US-007

### SPRINT-3 · approved · source: planning:Sprint 3

Third sprint delivers revisiting and deleting saved translations, plain-document download, and privacy enforcement.

Capacity: 20 points. Goal: Revisit, delete, document download, privacy enforcement, and free-to-use verification. Items planned: EPIC-003 (epic, unassigned); US-008 Read and copy the translated text on screen (3 pts, frontend-agent); US-009 Download the translation as a plain document (5 pts, backend-agent); EPIC-004 (epic, unassigned); US-010 Save translations to account history (5 pts, backend-agent); US-011 Revisit a previously saved translation (3 pts, frontend-agent); US-012 Delete a saved translation (3 pts, backend-agent); US-013 Keep saved translations private to my account (5 pts, security-agent).

**Related:** EPIC-003, EPIC-004, US-008, US-009, US-010, US-011, US-012, US-013
<!-- sdlc:auto:end narrative -->
