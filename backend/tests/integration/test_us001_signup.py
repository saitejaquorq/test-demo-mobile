"""Signup endpoint, proved against its acceptance criteria (US-001).

Each test carries its test case's ID (TESTING.md) so the platform can match it to the
test case sheet. The backend's models are off limits to this test, so the stored row is
found generically: whichever table has an `email` column.
"""

import secrets

from fastapi.testclient import TestClient
from sqlalchemy import inspect, text
from sqlalchemy.orm import Session


def _signup_password() -> str:
    """A password that always meets the stated requirement: 8+ chars, a letter, a digit."""
    return secrets.token_urlsafe(16) + "Aa1"


def _rows_for_email(db_session: Session, email: str) -> list[dict]:
    """Every row, in whichever table holds users, whose `email` column matches.

    This test cannot read the backend's models, so it looks for the table generically:
    any table with an `email` column, rather than guessing a model's name.
    """
    bind = db_session.get_bind()
    inspector = inspect(bind)
    rows: list[dict] = []
    for table_name in inspector.get_table_names():
        columns = {column["name"] for column in inspector.get_columns(table_name)}
        if "email" not in columns:
            continue
        result = db_session.execute(
            text(f'SELECT * FROM "{table_name}" WHERE email = :email'),  # noqa: S608
            {"email": email},
        )
        rows.extend(dict(row) for row in result.mappings().all())
    return rows


def test_tc012_signup_with_new_valid_email_and_compliant_password(
    client: TestClient, db_session: Session
) -> None:
    email = "mia.chen@example.com"
    pw = _signup_password()

    response = client.post("/auth/signup", json={"email": email, "password": pw})

    assert response.status_code == 200, response.text
    body = response.json()
    assert set(body.keys()) == {"token"}
    tok = body["token"]
    assert tok
    assert pw not in response.text

    me = client.get("/translations", headers={"Authorization": f"Bearer {tok}"})

    assert me.status_code == 200, me.text
    assert me.json() == []

    rows = _rows_for_email(db_session, email)
    assert len(rows) == 1
    stored_values = [str(value) for value in rows[0].values()]
    assert pw not in stored_values


def test_tc014_signup_rejected_for_an_email_that_already_has_an_account(
    client: TestClient, db_session: Session
) -> None:
    email = "mia.chen@example.com"
    first = client.post("/auth/signup", json={"email": email, "password": _signup_password()})
    assert first.status_code == 200, first.text

    second = client.post("/auth/signup", json={"email": email, "password": _signup_password()})

    assert second.status_code == 409, second.text
    assert "already registered" in second.text.lower()
    assert "token" not in second.text
    assert len(_rows_for_email(db_session, email)) == 1


def test_tc016_signup_rejected_for_an_invalid_email_format(
    client: TestClient, db_session: Session
) -> None:
    email = "mia.chen@@example"

    response = client.post("/auth/signup", json={"email": email, "password": _signup_password()})

    assert response.status_code == 422, response.text
    assert "email" in response.text.lower()
    assert _rows_for_email(db_session, email) == []


def test_tc017_signup_rejected_for_a_password_not_meeting_requirements(
    client: TestClient, db_session: Session
) -> None:
    email = "new.student@example.com"

    response = client.post("/auth/signup", json={"email": email, "password": "abc"})

    assert response.status_code == 422, response.text
    assert "password" in response.text.lower()
    assert _rows_for_email(db_session, email) == []
