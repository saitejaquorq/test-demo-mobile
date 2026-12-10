"""Error codes the API's endpoints return.

One constant per error: its HTTP status and a short, user-facing message. Routes
declare these in their `responses=` mapping so the OpenAPI document (and the
generated frontend client) knows about them before any handler raises one.
"""

from dataclasses import dataclass


@dataclass(frozen=True)
class ErrorCode:
    status_code: int
    message: str


# POST /auth/signup (AC-002): the email already has an account.
EMAIL_ALREADY_REGISTERED = ErrorCode(409, "This email address is already registered.")

# POST /auth/signup (AC-003): the email is not a valid address.
INVALID_EMAIL = ErrorCode(422, "Enter a valid email address.")

# POST /auth/signup (AC-003): the password does not meet the stated requirements.
WEAK_PASSWORD = ErrorCode(
    422, "Password must be at least 8 characters long and include a letter and a number."
)

# POST /auth/login (AC-005, NFR-003): wrong email or password. Generic on purpose: it
# never says which of the two was wrong, nor whether the email has an account.
INVALID_CREDENTIALS = ErrorCode(401, "Invalid email or password.")

# POST /auth/logout and any protected route (AC-006, AC-007): the session has already
# been revoked (signed out once already) or has expired from inactivity. Either way the
# token no longer authenticates, so the student must log in again.
SESSION_INVALID = ErrorCode(401, "Session is no longer valid. Please log in again.")

# POST /translations (AC-009): the request has no typed or pasted transcript text (a
# file upload was sent instead, or the text field is missing or blank).
TRANSLATION_TEXT_REQUIRED = ErrorCode(422, "Transcript text is required.")

# POST /translations (AC-014): the source or target language was not chosen.
TRANSLATION_LANGUAGE_REQUIRED = ErrorCode(422, "Choose both a source and a target language.")

# POST /translations (AC-014): a language that is not one of the supported languages.
TRANSLATION_INVALID_LANGUAGE = ErrorCode(
    422,
    "That language is invalid or not supported. Choose a supported language for translation.",
)

# POST /translations (AC-014): the source and target language are the same.
TRANSLATION_SAME_LANGUAGE = ErrorCode(
    422, "Source and target language are the same; choose two different languages."
)

# POST /translations (AC-016): the OpenAI translation service was unreachable or
# returned an error. Nothing is saved; the student sees this message and can retry.
TRANSLATION_SERVICE_ERROR = ErrorCode(
    502, "The translation could not be completed. Please try again."
)

# POST /translations (AC-017, NFR-006): the operator has not configured a valid
# OPENAI_API_KEY. The attempt fails safely with no partial or successful-looking
# result; the message points at the operator's configuration, not the student's input.
TRANSLATION_SERVICE_UNAVAILABLE = ErrorCode(
    503, "Translation service is not configured. Please try again later."
)

# GET /translations/{id} and GET /translations/{id}/document (AC-019, AC-022): no
# translation with that id belongs to the signed-in student. Returned both when the id
# does not exist at all and when it belongs to someone else, so a student can never tell
# the two apart (US-010's history is scoped to its owner only).
TRANSLATION_NOT_FOUND = ErrorCode(404, "Translation not found.")
