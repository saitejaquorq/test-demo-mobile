# Planning

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
### EPIC-001 · approved · source: planning:EPIC-001

Students create an account and sign in with email and password so their transcript translations can be saved privately to their account.

Session security is stated as checkable outcomes: sessions expire, and signing out ends the session. Passwords are stored hashed. The exact authentication mechanism is left to engineering. Assumption: standard email/password sign-up and login only; no social login or other mechanisms are in scope for this MVP.

**Related:** US-001, US-002, US-003

### EPIC-002 · approved · source: planning:EPIC-002

Core capability: a signed-in student types or pastes transcript text, selects source/target languages from a wide range, and receives a machine translation from OpenAI.

Assumptions: input is typed/pasted text only (no scan/PDF/photo upload or OCR); the app translates words only and does not convert grades/GPA between grading systems; the service requires an operator-configured API key (e.g. OPENAI_API_KEY); the app is free to use with no billing. OCR and grade-conversion are deliberately excluded (out of scope).

**Related:** US-004, US-005, US-006, US-007

### EPIC-003 · approved · source: planning:EPIC-003

The output of a translation is on-screen text the student can read and copy, with an optional download as a plain/simple document for inclusion in applications.

Assumption surfaced: the result is machine-translated text only; the app does not produce certified, notarised or officially stamped translations.

**Related:** US-008, US-009

### EPIC-004 · approved · source: planning:EPIC-004

Translations are saved to the student's account so they can be revisited later; history is private per account and each saved translation is deletable.

Assumption surfaced: transcript text is personal data; saved translations are private to each account and are not shared beyond the third-party translation API.

**Related:** US-010, US-011, US-012, US-013
<!-- sdlc:auto:end narrative -->
