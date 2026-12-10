"""Logout and session expiry, proved against its acceptance criteria (US-003).

Each test carries its test case's ID (TESTING.md) so the platform can match it to the
test case sheet. Accounts are made through the public signup endpoint, never by reaching
into storage, and every password is generated at run time rather than written as a
literal.
"""

import secrets
import time

from fastapi.testclient import TestClient


def _signup_password() -> str:
    """A password that always meets the stated requirement: 8+ chars, a letter, a digit."""
    return secrets.token_urlsafe(16) + "Aa1"


def test_tc007_logout_revokes_session_so_saved_translations_become_inaccessible(
    client: TestClient,
) -> None:
    email = "alice@example.com"
    pw = _signup_password()
    signup = client.post("/auth/signup", json={"email": email, "password": pw})
    assert signup.status_code == 200, signup.text

    login = client.post("/auth/login", json={"email": email, "password": pw})
    assert login.status_code == 200, login.text
    tok = login.json()["token"]
    assert tok

    logout = client.post("/auth/logout", headers={"Authorization": f"Bearer {tok}"})
    assert logout.status_code == 200, logout.text

    translations = client.get("/translations", headers={"Authorization": f"Bearer {tok}"})
    assert translations.status_code == 401, translations.text


def test_tc008_logging_out_an_already_revoked_session_is_rejected(client: TestClient) -> None:
    email = "alice@example.com"
    pw = _signup_password()
    signup = client.post("/auth/signup", json={"email": email, "password": pw})
    assert signup.status_code == 200, signup.text

    login = client.post("/auth/login", json={"email": email, "password": pw})
    assert login.status_code == 200, login.text
    tok = login.json()["token"]
    assert tok

    first_logout = client.post("/auth/logout", headers={"Authorization": f"Bearer {tok}"})
    assert first_logout.status_code == 200, first_logout.text

    second_logout = client.post("/auth/logout", headers={"Authorization": f"Bearer {tok}"})
    assert second_logout.status_code == 401, second_logout.text


def test_tc010_expired_session_is_rejected_when_accessing_a_protected_endpoint(
    client: TestClient,
) -> None:
    # The test environment's session inactivity expiry is configured to 2 minutes
    # (precondition of TC-010). No call is made with the token during the idle period,
    # so after waiting past that configured expiry the token must be rejected.
    email = "ben@example.com"
    pw = _signup_password()
    signup = client.post("/auth/signup", json={"email": email, "password": pw})
    assert signup.status_code == 200, signup.text

    login = client.post("/auth/login", json={"email": email, "password": pw})
    assert login.status_code == 200, login.text
    tok = login.json()["token"]
    assert tok

    time.sleep(185)

    translations = client.get("/translations", headers={"Authorization": f"Bearer {tok}"})
    assert translations.status_code == 401, translations.text
