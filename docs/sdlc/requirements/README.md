# Product Requirements

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
## Summary

### REQ-STACK-001 · approved · source: requirements:technology-stack

Product owner approved a fixed technology stack for this lightweight-scope app: FastAPI backend, AWS cloud, PostgreSQL database, React frontend.

- Backend: FastAPI 0.115 -- thin API layer that receives transcript text, calls the translation service, and saves/returns per-account history; Python keeps AI/translation provider integration simple.
- Cloud: AWS -- runs the web app, FastAPI server and PostgreSQL together; no fixed scale/deadline; data-residency and security controls help keep personal transcript data private and compliant.
- Database: PostgreSQL 16 -- relational, per-user ownership model for accounts and saved translations, supports reliable deletes and 'my history only' queries.
- Frontend: React 19 -- single-page interactive flow for pasting text, picking languages, viewing results without reload, and browsing history.

### REQ-SERVICES-001 · approved · source: requirements:services

Two external SaaS services are approved and required: OpenAI for translation and SendGrid for account emails.

- AI provider: OpenAI (SaaS, env OPENAI_API_KEY) -- performs the actual translation of pasted transcript text into the chosen target language; the one external service the product cannot work without.
- Email: SendGrid (SaaS, env SENDGRID_API_KEY) -- sends sign-up confirmation and password-reset emails for password-protected accounts holding personal transcript data.
Required API keys: OPENAI_API_KEY, SENDGRID_API_KEY.

### REQ-SCOPE-001 · approved · source: requirements:scope

Scope covers account-based transcript translation, language selection, result handling, and saved history; OCR upload and grade/GPA conversion are explicitly excluded.

In scope: student account sign-up/login (email + password); paste or type transcript text for translation; source and target language selection from a wide range of languages; machine translation via OpenAI; on-screen result the student can read and copy; saved history of past translations; revisit, and delete a saved translation; download translation as a plain document; free to use with no payment or billing.
Out of scope: uploading a scanned PDF or photo of a transcript with OCR text extraction; grade/GPA conversion between country grading systems (e.g. German scale or Indian percentage to US 4.0 GPA).

### REQ-FEAT-SIGNIN · approved · source: requirements:feature:Sign-in & accounts

Covers account creation, login, and session termination/expiry for students.

- Sign up with email and password: a new student creates an account with a valid email and a password meeting stated requirements, then is signed in; if the email already has an account, or email/password is invalid, the account is not created and the student is told what to correct.
- Log in to an existing account: a registered student signs in with email and password and is taken to the translation workspace; wrong email or password results in a generic 'invalid credentials' message, not being signed in.
- Sign out and session expiry: a signed-in student can sign out, ending the session; sessions also expire after a period of inactivity, after which the student must log in again to reach protected pages or saved translations.

### REQ-FEAT-TRANSLATE · approved · source: requirements:feature:Translating a transcript

Covers entering transcript text, choosing languages, running the translation via OpenAI, and the free-to-use guarantee.

- Enter transcript text: a signed-in student types or pastes transcript text as the translation source; no file/scan/photo upload is offered and the app makes clear only typed/pasted text is accepted; starting with empty input prompts the student to enter text.
- Choose source and target languages: student picks both from a wide range of languages; translation does not start unless both are chosen; if source and target are the same, the student is warned before proceeding.
- Translate the transcript text: on start, text is sent to the OpenAI translation service and translated wording is returned, without converting any grades/GPA/scores between grading systems; if the service is unavailable, errors, or no valid API key is configured, no translation is saved and the student sees a clear message and can retry.
- Free to use: sign up, translate, save, download and delete are never gated by payment, card details or subscription.

### REQ-FEAT-RESULT · approved · source: requirements:feature:Translation result

Covers how the translated result is displayed, copied, and downloaded.

- Read and copy the result: the translated transcript is shown on screen in a readable, selectable form; a copy action places the full translated text on the clipboard with confirmation; the result makes clear it is a machine translation, not a certified or notarised official translation.
- Download as a plain document: the student can download the translated text as a plain, simple document suitable for attaching to a university or immigration application; the document contains the translated text and is clearly marked as a plain machine translation with no certification, stamp or notarisation.

### REQ-FEAT-HISTORY · approved · source: requirements:feature:Saved history

Covers saving completed translations, revisiting them, and deleting them from account history.

- Save translations to history: on successful completion, a translation is saved to the student's account history along with source/target languages and date; history shows a list with enough detail to identify each entry.
- Revisit a saved translation: the student can open a past translation to view its source text and translated result, and can copy or download it again.
- Delete a saved translation: the student can delete a saved translation after confirming; it is removed from the account, no longer appears in history, and cannot be revisited.

### NFR-001 · approved · source: requirements:NFR-001

Security: student passwords are never stored in readable form, only hashed.

Passwords stored only as hashes; never stored in readable/plaintext form.

### NFR-002 · approved · source: requirements:NFR-002

Security: sessions end on sign-out and expire after inactivity, protecting transcript data on shared/unattended devices.

A student's session ends when they sign out, and expires after a period of inactivity; after either event the student must log in again to reach protected pages or saved translations.

### NFR-003 · approved · source: requirements:NFR-003

Security: failed login shows only a generic invalid-credentials message.

When login fails, the student sees a generic message that the credentials are invalid, without revealing whether the email or the password was the problem.

### NFR-004 · approved · source: requirements:NFR-004

Privacy: saved translations are visible only to their owning account.

Other signed-in students cannot see, open or download another account's saved translations; a non-signed-in visitor cannot view any account's history and must log in first.

### NFR-005 · approved · source: requirements:NFR-005

Privacy: transcript text is shared only with the translation service, no other third party.

Transcript text is personal data and is sent only to the third-party translation service (OpenAI) for the purpose of translating it; it is not shared with any other third party.

### NFR-006 · approved · source: requirements:NFR-006

Availability: translation failures are handled safely with no partial or false-success results.

If the translation service is unavailable, returns an error, or no valid API key is configured, the attempt fails safely: no translation is saved, no partial result is shown as successful, and the student sees a clear message and can retry.

### NFR-007 · approved · source: requirements:NFR-007

Compliance: results are clearly marked as uncertified machine translation, on-screen and in downloads.

Both the on-screen result and the downloaded document make clear that the output is a machine translation and not a certified, notarised or officially stamped translation.
<!-- sdlc:auto:end narrative -->

<!-- sdlc:auto:start summary -->
**Requirements version:** v1  
**Delivery scope:** lightweight  
**Approved:** 2026-12-08

**Capabilities in scope:** Student account sign-up and login, Paste or type transcript text for translation, Source and target language selection, Machine translation of transcript text, On-screen translated result the student can read and copy, Saved history of a student's past translations, Revisit a previously saved translation, Delete a saved translation, Download the translation as a plain document, OpenAI as the machine-translation service, Email and password account sign-up and login, Wide range of student-chosen source and target languages, Plain/simple document download format, Free to use with no payment or billing

**Approved technology stack:**

| Layer | Choice | Rationale |
|---|---|---|
| backend | FastAPI | The backend's main job is to receive transcript text, call the translation service, and save/return history per account — a thin, mostly API-shaped layer. FastAPI is Python, which is the natural language for talking to AI/translation providers like OpenAI, so that integration stays simple. It's the default and keeps the server small and quick to build for a self-serve app of this size. |
| cloud | AWS | You have no fixed scale or deadline and want a straightforward, free-to-use app to start. AWS is the default and runs the web app, the FastAPI server and PostgreSQL together, and can grow quietly if usage picks up. Because transcripts are personal data, AWS's data-residency and security controls help you keep that storage private and compliant. |
| database | PostgreSQL | You need to store accounts and each student's saved translations privately, and let them delete any of them. That's exactly the structured, per-user ownership a relational database handles cleanly, so deletes and 'show me only my history' stay reliable. PostgreSQL is the default and will comfortably hold transcript text records for your expected individual usage. |
| frontend | React | Your students do everything in one place: paste transcript text, pick two languages, read the result, copy it, and browse their saved history. React handles this kind of interactive single-page flow well and lets the translation appear without the page reloading, which matters when someone is pasting a block of text and waiting for it back. It's also the default here and the easiest to find people to maintain. |
<!-- sdlc:auto:end summary -->

<!-- sdlc:auto:start epics -->
## EPIC-001: Student Account Access

Students create an account and sign in with email and password so their transcript translations can be saved privately to their account. Session security is stated as outcomes a student can check: sessions expire, and signing out ends the session. Passwords are stored hashed. The exact authentication mechanism is left to engineering. Assumption: standard email/password sign-up and login; no social login or other mechanisms are in scope for this MVP.

### US-001: Sign up with email and password

**Priority:** high

> As a prospective student user, I want to create an account using my email address and a password, so that I can save and revisit my transcript translations privately.

| ID | Given | When | Then |
|---|---|---|---|
| AC-001 | I am on the sign-up page and have not registered before | I enter a valid email address and a password that meets the stated requirements and submit | my account is created, my password is stored only in hashed form, and I am signed in |
| AC-002 | I am on the sign-up page | I enter an email address that already has an account | the account is not created and I am told the email is already registered |
| AC-003 | I am on the sign-up page | I submit an invalid email or a password that does not meet the stated requirements | the account is not created and I see a message explaining what to correct |

### US-002: Log in to an existing account

**Priority:** high

> As a registered student, I want to log in with my email and password, so that I can access my saved translations and create new ones.

| ID | Given | When | Then |
|---|---|---|---|
| AC-004 | I have a registered account | I enter my correct email and password and submit | I am signed in and taken to my translation workspace |
| AC-005 | I have a registered account | I enter an incorrect email or password | I am not signed in and I see a generic message that the credentials are invalid |

### US-003: Log out and session expiry

**Priority:** high

> As a signed-in student, I want my session to end when I sign out and to expire after a period of inactivity, so that my transcript data is not left accessible on a shared or unattended device.

| ID | Given | When | Then |
|---|---|---|---|
| AC-006 | I am signed in | I choose to sign out | my session ends and I must log in again to access my saved translations |
| AC-007 | I am signed in and my session has reached its expiry period | I next try to access a protected page or my saved translations | my session is no longer valid and I am prompted to log in again |

## EPIC-002: Transcript Translation

The core capability: a signed-in student types or pastes the text of their academic transcript, selects a source and target language from a wide range of student-chosen languages, and receives a machine translation produced by a third-party LLM/machine-translation service (OpenAI). Assumptions surfaced here: input is typed/pasted text only (no scan/PDF/photo upload or OCR); the app translates words only and does not convert grades/GPA between grading systems; the service requires an API key such as OPENAI_API_KEY configured by the operator; the app is free to use with no billing. The out-of-scope OCR and grade-conversion items are deliberately excluded.

### US-004: Enter transcript text to translate

**Priority:** critical

> As a signed-in student, I want to type or paste the text of my transcript into the app, so that I can have it translated without needing to upload a file.

| ID | Given | When | Then |
|---|---|---|---|
| AC-008 | I am signed in and on the translation workspace | I type or paste transcript text into the input field | the text is accepted and retained as the source for translation |
| AC-009 | I am on the translation workspace | I look for a way to upload a scanned PDF or photo of my transcript | no upload or OCR option is offered, and the app makes clear that input is typed or pasted text only |
| AC-010 | the input field is empty | I attempt to start a translation | the translation does not start and I am prompted to enter transcript text |

### US-005: Select source and target languages

**Priority:** critical

> As a signed-in student, I want to choose the source language of my transcript and the target language to translate into from a wide range of languages, so that I can translate between whichever language pair my application requires.

| ID | Given | When | Then |
|---|---|---|---|
| AC-011 | I am on the translation workspace | I open the source and target language selectors | I can choose from a wide range of languages for both source and target, not a single fixed pair |
| AC-012 | I have entered transcript text | I have not selected both a source and a target language | the translation does not start and I am prompted to choose both languages |
| AC-013 | I have selected the same language for source and target | I attempt to translate | I am warned that source and target are the same before proceeding |

### US-006: Receive a machine translation of the transcript text

**Priority:** critical

> As a signed-in student, I want the app to translate my transcript text into the target language using a machine-translation service, so that I can read my transcript in the language my university or immigration application needs.

| ID | Given | When | Then |
|---|---|---|---|
| AC-014 | I have entered transcript text and selected a valid source and target language | I start the translation | the app sends the text to the third-party machine-translation service (OpenAI) and returns the translated text |
| AC-015 | a translation is produced | I read the result | the app has translated the wording only and has not converted any grades, GPA or scores between grading systems |
| AC-016 | the translation service is unavailable or returns an error | I start a translation | no translation is saved and I see a clear message that the translation could not be completed and I can retry |
| AC-017 | the operator has not configured a valid translation-service API key such as OPENAI_API_KEY | a translation is attempted | the attempt fails safely with an operator-facing error and no partial result is shown to the student as if successful |

### US-007: Use the app free of charge

**Priority:** medium

> As a student, I want to use the app without any payment, subscription or billing, so that I can translate my transcript at no cost at launch.

| ID | Given | When | Then |
|---|---|---|---|
| AC-018 | I am using any part of the app | I sign up, translate, save, download or delete | I am never asked for payment, card details or a subscription, and no billing step blocks me |

## EPIC-003: Translation Result, Copy and Download

The output of a translation is on-screen text the student can read and copy, with an optional download as a plain/simple document for inclusion in applications. Assumption surfaced: the result is machine-translated text only; the app does not produce certified, notarised or officially stamped translations.

### US-008: Read and copy the translated text on screen

**Priority:** high

> As a signed-in student, I want to read the translated transcript on screen and copy it, so that I can paste it into my application materials.

| ID | Given | When | Then |
|---|---|---|---|
| AC-019 | a translation has been produced | the result is displayed | the translated text is shown on screen in a readable form that I can select and copy |
| AC-020 | a translation result is displayed | I use the copy action | the full translated text is placed on my clipboard and I receive confirmation |
| AC-021 | a translation result is displayed | I look at the result | the app makes clear this is a machine translation and not a certified or notarised official translation |

### US-009: Download the translation as a plain document

**Priority:** medium

> As a signed-in student, I want to download the translated text as a plain, simple document, so that I can attach it to a university admission or immigration application.

| ID | Given | When | Then |
|---|---|---|---|
| AC-022 | a translation result is displayed | I choose to download it | a plain/simple document containing the translated text is downloaded to my device |
| AC-023 | I download a translation | I open the downloaded document | it contains the translated text and is clearly a plain machine translation with no certification, stamp or notarisation |

## EPIC-004: Saved Translation History and Privacy

Translations are saved to the student's account so they can revisit them later. History is private per account and each saved translation is deletable by the student. Assumption surfaced: transcript text is personal data; saved translations are private to each account and are not shared beyond the third-party translation API.

### US-010: Save translations to account history

**Priority:** high

> As a signed-in student, I want my completed translations to be saved to my account, so that I can come back to them without re-entering my transcript.

| ID | Given | When | Then |
|---|---|---|---|
| AC-024 | I am signed in and a translation completes successfully | the result is produced | the translation, its source and target languages, and the date are saved to my account history |
| AC-025 | I have saved translations | I open my history | I see a list of my past translations with enough detail (such as languages and date) to identify each one |

### US-011: Revisit a previously saved translation

**Priority:** high

> As a signed-in student, I want to open a past translation from my history, so that I can read, copy or download it again.

| ID | Given | When | Then |
|---|---|---|---|
| AC-026 | I have saved translations in my history | I select one from the list | its source text and translated result are displayed and I can copy or download the translation |

### US-012: Delete a saved translation

**Priority:** high

> As a signed-in student, I want to delete a saved translation from my account, so that I control my personal transcript data and can remove what I no longer need.

| ID | Given | When | Then |
|---|---|---|---|
| AC-027 | I am viewing a saved translation or my history list | I choose to delete a translation and confirm | that translation is removed from my account and no longer appears in my history |
| AC-028 | I have deleted a translation | I return to my history | the deleted translation is gone and cannot be revisited |

### US-013: Keep saved translations private to my account

**Priority:** high

> As a signed-in student, I want my saved transcript translations to be visible only to me, so that my personal data is not exposed to other users.

| ID | Given | When | Then |
|---|---|---|---|
| AC-029 | I have saved translations | another signed-in student uses the app | they cannot see, open or download my saved translations |
| AC-030 | I am not signed in | I try to access saved translations | I am required to log in and cannot view any account's history |
| AC-031 | my transcript text is processed | a translation is produced | the text is sent only to the third-party translation API for the purpose of translating it and is not shared with any other third party |
<!-- sdlc:auto:end epics -->
