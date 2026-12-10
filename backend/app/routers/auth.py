"""Sign-up endpoint: create an account and sign the student in.

Validates the email and the password, rejects an email already registered, stores the
password only as a hash (app.auth.hash_password), sends the confirmation email through
SendGrid (app.email) and returns an opaque session token so the new account is signed in
immediately, the same token shape /auth/login returns.
"""

import re
from datetime import UTC, datetime
from typing import Annotated

from email_validator import EmailNotValidError, validate_email
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.auth import USER_ROLE, current_session, ensure_user, find_user, issue_token
from app.database import get_db
from app.email import send_confirmation_email
from app.errors import EMAIL_ALREADY_REGISTERED, INVALID_EMAIL, SESSION_INVALID, WEAK_PASSWORD
from app.models import Session as UserSession
from app.schemas import LogoutResponse, SignupRequest, SignupResponse

router = APIRouter(prefix="/auth", tags=["Auth"])

# At least 8 characters, with at least one letter and one digit (the requirement
# WEAK_PASSWORD's message states).
_PASSWORD_PATTERN = re.compile(r"(?=.*[A-Za-z])(?=.*\d).{8,}")


def _normalized_email(email: str) -> str:
    """The address, normalized. Raises INVALID_EMAIL when it is not a valid address."""
    try:
        result = validate_email(email, check_deliverability=False)
    except EmailNotValidError:
        raise HTTPException(INVALID_EMAIL.status_code, INVALID_EMAIL.message) from None
    return result.normalized


def _validate_password(password: str) -> None:
    """Raises WEAK_PASSWORD when the password does not meet the stated requirements."""
    if not _PASSWORD_PATTERN.fullmatch(password):
        raise HTTPException(WEAK_PASSWORD.status_code, WEAK_PASSWORD.message)


@router.post(
    "/signup",
    response_model=SignupResponse,
    responses={
        EMAIL_ALREADY_REGISTERED.status_code: {"description": EMAIL_ALREADY_REGISTERED.message},
        INVALID_EMAIL.status_code: {"description": INVALID_EMAIL.message},
        WEAK_PASSWORD.status_code: {"description": WEAK_PASSWORD.message},
    },
)
def signup(body: SignupRequest, session: Annotated[Session, Depends(get_db)]) -> SignupResponse:
    email = _normalized_email(body.email.strip())
    _validate_password(body.password)
    created = ensure_user(session, email=email, password=body.password, role=USER_ROLE)
    if not created:
        raise HTTPException(EMAIL_ALREADY_REGISTERED.status_code, EMAIL_ALREADY_REGISTERED.message)
    session.commit()
    user = find_user(session, email)
    assert user is not None  # just created, in the same transaction
    send_confirmation_email(email)
    return SignupResponse(token=issue_token(user))


@router.post(
    "/logout",
    response_model=LogoutResponse,
    responses={
        SESSION_INVALID.status_code: {"description": SESSION_INVALID.message},
    },
)
def logout(
    record: Annotated[UserSession, Depends(current_session)],
    session: Annotated[Session, Depends(get_db)],
) -> LogoutResponse:
    """Revokes the current session (AC-006): it can no longer authenticate any request,
    including a second logout attempt with the same token."""
    record.revoked_at = datetime.now(UTC)
    session.add(record)
    session.commit()
    return LogoutResponse()
