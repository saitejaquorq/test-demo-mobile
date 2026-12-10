"""Revisiting a saved translation, proved against its acceptance criteria (US-011).

Each test carries its test case's ID (TESTING.md) so the platform can match it to the
test case sheet. The backend's models are off limits to this test, so translations are
made and read only through the public /translations endpoints.
"""

import secrets
from uuid import uuid4

from fastapi.testclient import TestClient

from app.auth import USER_ROLE, ensure_user


def _translated_text(body: dict) -> str | None:
    return body.get("translatedText") or body.get("translation") or body.get("resultText")


def test_tc075_fetch_a_saved_translation_by_id_returns_source_and_translated_text(
    auth_client: TestClient,
) -> None:
    text = "Bonjour tout le monde"

    created = auth_client.post(
        "/translations",
        json={
            "text": text,
            "sourceLanguage": "French",
            "targetLanguage": "English",
        },
    )
    assert created.status_code == 200, created.text
    body = created.json()
    translation_id = body["id"]
    assert body.get("sourceText") == text
    translated = _translated_text(body)
    assert translated

    fetched = auth_client.get(f"/translations/{translation_id}")

    assert fetched.status_code == 200, fetched.text
    fetched_body = fetched.json()
    assert fetched_body.get("sourceText") == text
    assert _translated_text(fetched_body) == translated


def test_tc076_download_a_saved_translation_as_a_text_document(
    auth_client: TestClient,
) -> None:
    text = "Bonjour tout le monde"

    created = auth_client.post(
        "/translations",
        json={
            "text": text,
            "sourceLanguage": "French",
            "targetLanguage": "English",
        },
    )
    assert created.status_code == 200, created.text
    body = created.json()
    translation_id = body["id"]
    translated = _translated_text(body)
    assert translated

    document = auth_client.get(f"/translations/{translation_id}/document")

    assert document.status_code == 200, document.text
    content_type = document.headers.get("content-type", "")
    assert "text/plain" in content_type
    disposition = document.headers.get("content-disposition", "")
    assert "attachment" in disposition.lower()
    assert translated in document.text


def test_tc077_cannot_view_another_students_saved_translation(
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
            "text": "Hola a todos",
            "sourceLanguage": "Spanish",
            "targetLanguage": "English",
        },
    )
    assert luis_translation.status_code == 200, luis_translation.text
    translation_id = luis_translation.json()["id"]

    response = auth_client.get(f"/translations/{translation_id}")

    assert response.status_code in (403, 404), response.text
    assert "Hola a todos" not in response.text


def test_tc078_fetching_a_non_existent_saved_translation_fails(
    auth_client: TestClient,
) -> None:
    response = auth_client.get("/translations/T-9999")

    assert response.status_code == 404, response.text
