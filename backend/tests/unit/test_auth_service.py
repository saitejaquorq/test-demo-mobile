"""Unit tests for the sign-up service: hashing, duplicate rejection and validation.

Uses an in-memory SQLite database rather than the project's PostgreSQL fixtures
(tests/conftest.py), since these are plain unit tests of the service functions and
should not require a running database.
"""

from collections.abc import Iterator

import pytest
from fastapi import HTTPException
from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker

from app.auth import USER_ROLE, ensure_user, find_user, hash_password, verify_password
from app.database import Base
from app.errors import INVALID_EMAIL, WEAK_PASSWORD
from app.routers.auth import _normalized_email, _validate_password


@pytest.fixture
def session() -> Iterator[Session]:
    engine = create_engine("sqlite:///:memory:", future=True)
    Base.metadata.create_all(engine)
    factory = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)
    with factory() as db_session:
        yield db_session
    engine.dispose()


def test_ac001_password_is_stored_only_as_a_hash(session: Session) -> None:
    ensure_user(session, email="mia.chen@example.com", password="Secur3Pass!", role=USER_ROLE)
    session.flush()
    user = find_user(session, "mia.chen@example.com")
    assert user is not None
    assert user.password_hash != "Secur3Pass!"
    assert verify_password("Secur3Pass!", user.password_hash)


def test_ac001_hash_password_produces_a_verifiable_hash_not_the_plain_text() -> None:
    hashed = hash_password("Secur3Pass!")
    assert hashed != "Secur3Pass!"
    assert verify_password("Secur3Pass!", hashed)
    assert not verify_password("WrongPass1", hashed)


def test_ac002_rejects_creating_a_second_account_for_the_same_email(session: Session) -> None:
    created_first = ensure_user(
        session, email="mia.chen@example.com", password="Secur3Pass!", role=USER_ROLE
    )
    created_second = ensure_user(
        session, email="mia.chen@example.com", password="NewPass123!", role=USER_ROLE
    )
    assert created_first is True
    assert created_second is False


def test_ac003_rejects_an_invalid_email_format() -> None:
    with pytest.raises(HTTPException) as excinfo:
        _normalized_email("mia.chen@@example")
    assert excinfo.value.status_code == INVALID_EMAIL.status_code
    assert excinfo.value.detail == INVALID_EMAIL.message


def test_ac003_accepts_a_valid_email_format() -> None:
    normalized = _normalized_email("new.student@example.com")
    assert "@" in normalized


def test_ac003_rejects_a_password_that_does_not_meet_requirements() -> None:
    with pytest.raises(HTTPException) as excinfo:
        _validate_password("abc")
    assert excinfo.value.status_code == WEAK_PASSWORD.status_code
    assert excinfo.value.detail == WEAK_PASSWORD.message


def test_ac003_rejects_a_password_missing_a_digit() -> None:
    with pytest.raises(HTTPException):
        _validate_password("NoDigitsHere")


def test_ac003_rejects_a_password_missing_a_letter() -> None:
    with pytest.raises(HTTPException):
        _validate_password("12345678")


def test_ac003_accepts_a_compliant_password() -> None:
    _validate_password("Secur3Pass!")
