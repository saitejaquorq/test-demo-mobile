"""Deleting a saved translation, proved against its acceptance criteria (US-012).

Each test carries its test case's ID (TESTING.md) so the platform can match it to the
test case sheet. The backend's models are off limits to this test, so translations are
made and read only through the public /translations endpoints.
"""

import secrets
from uuid import uuid4

from fastapi.testclient import TestClient

from app.auth import USER_ROLE, ensure_user


def _items(response_json: object) -> list:
    return (
        response_json.get("items", response_json)
        if isinstance(response_json, dict)
        else response_json
    )


def test_tc063_delete_a_saved_translation_removes_it_from_history(
    auth_client: TestClient,
) -> None:
    created = auth_client.post(
        "/translations",
        json={
            "text": "Bonjour tout le monde",
            "sourceLanguage": "English",
            "targetLanguage": "French",
        },
    )
    assert created.status_code == 200, created.text
    translation_id = created.json()["id"]

    deleted = auth_client.delete(f"/translations/{translation_id}")
    assert deleted.status_code in (200, 204), deleted.text

    listing = auth_client.get("/translations")
    assert listing.status_code == 200, listing.text
    items = _items(listing.json())
    assert not any(item.get("id") == translation_id for item in items)

    fetched = auth_client.get(f"/translations/{translation_id}")
    assert fetched.status_code == 404, fetched.text


def test_tc064_cannot_delete_another_students_translation(
    auth_client: TestClient, client: TestClient, db_session
) -> None:
    luis_email = f"luis-{uuid4().hex[:12]}@example.com"
    luis_pw = secrets.token_urlsafe(16)
    ensure_user(db_session, email=luis_email, password=luis_pw, role=USER_ROLE)
    luis_login = client.post("/auth/login", json={"email": luis_email, "password": luis_pw})
    assert luis_login.status_code == 200, luis_login.text
    luis_client = TestClient(client.app)
    luis_client.headers["Authorization"] = f"Bearer {luis_login.json()['token']}"

    luis_translation = luis_client.post(
        "/translations",
        json={
            "text": "Ola a todos",
            "sourceLanguage": "Portuguese",
            "targetLanguage": "English",
        },
    )
    assert luis_translation.status_code == 200, luis_translation.text
    translation_id = luis_translation.json()["id"]

    response = auth_client.delete(f"/translations/{translation_id}")
    assert response.status_code in (403, 404), response.text

    listing = luis_client.get("/translations")
    assert listing.status_code == 200, listing.text
    items = _items(listing.json())
    assert any(item.get("id") == translation_id for item in items)


def test_tc065_delete_a_non_existent_translation_fails_cleanly(
    auth_client: TestClient,
) -> None:
    response = auth_client.delete("/translations/T-9999")

    assert response.status_code == 404, response.text


def test_tc068_deleted_translation_stays_gone_in_a_new_session(
    client: TestClient, db_session
) -> None:
    email = f"maria-{uuid4().hex[:12]}@example.com"
    pw = secrets.token_urlsafe(16)
    ensure_user(db_session, email=email, password=pw, role=USER_ROLE)

    login = client.post("/auth/login", json={"email": email, "password": pw})
    assert login.status_code == 200, login.text
    tok = login.json()["token"]

    first_client = TestClient(client.app)
    first_client.headers["Authorization"] = f"Bearer {tok}"

    created = first_client.post(
        "/translations",
        json={
            "text": "Guten Tag zusammen",
            "sourceLanguage": "German",
            "targetLanguage": "English",
        },
    )
    assert created.status_code == 200, created.text
    translation_id = created.json()["id"]

    deleted = first_client.delete(f"/translations/{translation_id}")
    assert deleted.status_code in (200, 204), deleted.text

    logout = first_client.post("/auth/logout")
    assert logout.status_code == 200, logout.text

    relogin = client.post("/auth/login", json={"email": email, "password": pw})
    assert relogin.status_code == 200, relogin.text
    new_tok = relogin.json()["token"]
    assert new_tok

    new_client = TestClient(client.app)
    new_client.headers["Authorization"] = f"Bearer {new_tok}"

    fetched = new_client.get(f"/translations/{translation_id}")
    assert fetched.status_code == 404, fetched.text

    listing = new_client.get("/translations")
    assert listing.status_code == 200, listing.text
    items = _items(listing.json())
    assert not any(item.get("id") == translation_id for item in items)
