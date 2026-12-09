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
