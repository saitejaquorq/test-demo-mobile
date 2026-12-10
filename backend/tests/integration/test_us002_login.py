"""Login endpoint, proved against its acceptance criteria (US-002).

Each test carries its test case's ID (TESTING.md) so the platform can match it to the
test case sheet. The backend's models are off limits to this test, so accounts are made
through the public signup endpoint rather than by reaching into storage.
"""

import secrets

from fastapi.testclient import TestClient


def _signup_password() -> str:
    """A password that always meets the stated requirement: 8+ chars, a letter, a digit."""
    return secrets.token_urlsafe(16) + "Aa1"


def test_tc001_successful_login_returns_a_session_token(client: TestClient) -> None:
    email = "maria@example.com"
    pw = _signup_password()
    signup = client.post("/auth/signup", json={"email": email, "password": pw})
    assert signup.status_code == 200, signup.text

    response = client.post("/auth/login", json={"email": email, "password": pw})

    assert response.status_code == 200, response.text
    body = response.json()
    assert set(body.keys()) == {"token"}
    tok = body["token"]
    assert tok
    assert pw not in response.text

    me = client.get("/auth/me", headers={"Authorization": f"Bearer {tok}"})
    assert me.status_code == 200, me.text


def test_tc003_login_fails_with_wrong_password(client: TestClient) -> None:
    email = "maria@example.com"
    pw = _signup_password()
    signup = client.post("/auth/signup", json={"email": email, "password": pw})
    assert signup.status_code == 200, signup.text

    response = client.post("/auth/login", json={"email": email, "password": "WrongPass999"})

    assert response.status_code == 401, response.text
    body_text = response.text.lower()
    assert "invalid" in body_text
    assert "token" not in body_text
    assert "wrong password" not in body_text
    assert "incorrect password" not in body_text


def test_tc004_login_fails_with_unregistered_email(client: TestClient) -> None:
    email = "ghost@example.com"

    response = client.post("/auth/login", json={"email": email, "password": "AnyPass123"})

    assert response.status_code == 401, response.text
    body_text = response.text.lower()
    assert "invalid" in body_text
    assert "token" not in body_text
    assert "does not exist" not in body_text
    assert "not found" not in body_text
    assert "unregistered" not in body_text
    assert "no account" not in body_text
