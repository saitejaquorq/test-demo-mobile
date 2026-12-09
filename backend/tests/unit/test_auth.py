"""Unit tests for the login service: successful sign-in and generic rejection.

Uses an in-memory SQLite database (like tests/unit/test_auth_service.py), since these
are plain unit tests of the service functions and should not require a running database.
"""

import secrets
from collections.abc import Iterator

import jwt
import pytest
from fastapi import HTTPException
from sqlalchemy import create_engine, select
from sqlalchemy.orm import Session, sessionmaker

from app.auth import (
    _ALGORITHM,
    _SECRET,
    USER_ROLE,
    create_session,
    ensure_user,
    find_user,
    issue_token,
    verify_password,
)
from app.database import Base
from app.errors import INVALID_CREDENTIALS
from app.models import Session as UserSession


@pytest.fixture
def session() -> Iterator[Session]:
    engine = create_engine("sqlite:///:memory:", future=True)
    Base.metadata.create_all(engine)
    factory = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)
    with factory() as db_session:
        yield db_session
    engine.dispose()


def _login(session: Session, email: str, password: str) -> str:
    """The behaviour of POST /auth/login, without the HTTP layer around it."""
    user = find_user(session, email)
    if user is None or not verify_password(password, user.password_hash or ""):
        raise HTTPException(INVALID_CREDENTIALS.status_code, INVALID_CREDENTIALS.message)
    token = issue_token(user)
    create_session(session, user, token)
    session.commit()
    return token


def test_ac004_correct_credentials_sign_the_student_in(session: Session) -> None:
    pw = secrets.token_urlsafe(16)
    ensure_user(session, email="maria@example.com", password=pw, role=USER_ROLE)

    token = _login(session, "maria@example.com", pw)

    claims = jwt.decode(token, _SECRET, algorithms=[_ALGORITHM])
    user = find_user(session, "maria@example.com")
    assert user is not None
    assert claims["sub"] == user.id


def test_ac004_login_creates_a_server_side_session_for_the_returned_token(
    session: Session,
) -> None:
    pw = secrets.token_urlsafe(16)
    ensure_user(session, email="maria@example.com", password=pw, role=USER_ROLE)

    token = _login(session, "maria@example.com", pw)

    user = find_user(session, "maria@example.com")
    assert user is not None
    sessions = session.scalars(select(UserSession).where(UserSession.user_id == user.id)).all()
    assert len(sessions) == 1
    assert sessions[0].token_hash != token


def test_ac005_wrong_password_is_rejected_with_the_generic_message(session: Session) -> None:
    pw = secrets.token_urlsafe(16)
    ensure_user(session, email="maria@example.com", password=pw, role=USER_ROLE)

    with pytest.raises(HTTPException) as excinfo:
        _login(session, "maria@example.com", secrets.token_urlsafe(16))

    assert excinfo.value.status_code == INVALID_CREDENTIALS.status_code
    assert excinfo.value.detail == INVALID_CREDENTIALS.message


def test_ac005_unregistered_email_is_rejected_with_the_same_generic_message(
    session: Session,
) -> None:
    with pytest.raises(HTTPException) as excinfo:
        _login(session, "ghost@example.com", secrets.token_urlsafe(16))

    assert excinfo.value.status_code == INVALID_CREDENTIALS.status_code
    assert excinfo.value.detail == INVALID_CREDENTIALS.message


def test_ac005_no_session_is_created_on_a_failed_login(session: Session) -> None:
    pw = secrets.token_urlsafe(16)
    ensure_user(session, email="maria@example.com", password=pw, role=USER_ROLE)

    with pytest.raises(HTTPException):
        _login(session, "maria@example.com", secrets.token_urlsafe(16))
    with pytest.raises(HTTPException):
        _login(session, "ghost@example.com", secrets.token_urlsafe(16))

    assert session.scalars(select(UserSession)).all() == []
