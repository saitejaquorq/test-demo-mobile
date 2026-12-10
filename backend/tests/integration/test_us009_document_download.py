"""Translation document download endpoint, proved against its acceptance criteria (US-009).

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


def test_tc070_download_document_for_own_translation_returns_plain_attachment(
    auth_client: TestClient,
) -> None:
    text = "Transcript grades: Mathematics - A, Physics - B"

    created = auth_client.post(
        "/translations",
        json={
            "text": text,
            "sourceLanguage": "English",
            "targetLanguage": "French",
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


def test_tc071_download_is_refused_for_a_translation_that_is_not_the_callers_own(
    auth_client: TestClient, client: TestClient, db_session
) -> None:
    maria_translation = auth_client.post(
        "/translations",
        json={
            "text": "Transcript grades: Chemistry - A, Biology - B",
            "sourceLanguage": "English",
            "targetLanguage": "Spanish",
        },
    )
    assert maria_translation.status_code == 200, maria_translation.text
    translation_id = maria_translation.json()["id"]

    diego_email = f"diego-{uuid4().hex[:12]}@example.com"
    diego_pw = secrets.token_urlsafe(16)
    ensure_user(db_session, email=diego_email, password=diego_pw, role=USER_ROLE)
    diego_login = client.post("/auth/login", json={"email": diego_email, "password": diego_pw})
    assert diego_login.status_code == 200, diego_login.text
    diego_client = TestClient(client.app)
    diego_client.headers["Authorization"] = f"Bearer {diego_login.json()['token']}"

    response = diego_client.get(f"/translations/{translation_id}/document")

    assert response.status_code == 404, response.text
    assert not response.text.strip() or "Chemistry" not in response.text


def test_tc073_downloaded_document_shows_translated_text_plus_uncertified_notice(
    auth_client: TestClient,
) -> None:
    text = "Transcript: Chemistry - A, Biology - B+"

    created = auth_client.post(
        "/translations",
        json={
            "text": text,
            "sourceLanguage": "English",
            "targetLanguage": "German",
        },
    )
    assert created.status_code == 200, created.text
    body = created.json()
    translation_id = body["id"]
    translated = _translated_text(body)
    assert translated

    document = auth_client.get(f"/translations/{translation_id}/document")

    assert document.status_code == 200, document.text
    content = document.text
    assert translated in content

    lowered = content.lower()
    assert "machine translation" in lowered
    assert "uncertified" in lowered or "not certified" in lowered

    assert "notarised" not in lowered
    assert "notarized" not in lowered
    assert "stamp" not in lowered
    assert "seal" not in lowered
    # "certified" wording is only acceptable as part of "uncertified" / "not certified".
    stripped = lowered.replace("uncertified", "").replace("not certified", "")
    assert "certified" not in stripped
    assert "certification" not in stripped
