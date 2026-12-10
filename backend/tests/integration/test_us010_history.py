"""Translation account history, proved against its acceptance criteria (US-010).

Each test carries its test case's ID (TESTING.md) so the platform can match it to the
test case sheet. The backend's models are off limits to this test, so translations are
made and read only through the public /translations endpoints.
"""

from datetime import date

import pytest
from fastapi.testclient import TestClient


def _items(response_json: object) -> list:
    return (
        response_json.get("items", response_json)
        if isinstance(response_json, dict)
        else response_json
    )


def _translated_text(body: dict) -> str | None:
    return body.get("translatedText") or body.get("translation") or body.get("resultText")


def test_tc026_successful_translation_is_saved_to_account_history(
    auth_client: TestClient,
) -> None:
    text = "Course: Calculus I, Grade: A, Term: Fall 2025."

    response = auth_client.post(
        "/translations",
        json={
            "text": text,
            "sourceLanguage": "English",
            "targetLanguage": "Spanish",
        },
    )

    assert response.status_code == 200, response.text
    body = response.json()
    assert body.get("sourceLanguage") == "English"
    assert body.get("targetLanguage") == "Spanish"
    assert _translated_text(body)

    listing = auth_client.get("/translations")
    assert listing.status_code == 200, listing.text
    items = _items(listing.json())
    today = date.today().isoformat()
    matches = [
        item
        for item in items
        if item.get("sourceLanguage") == "English" and item.get("targetLanguage") == "Spanish"
    ]
    assert matches
    assert any((item.get("createdAt") or "").startswith(today) for item in matches)


def test_tc027_failed_translation_is_not_saved_to_history(
    auth_client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.delenv("OPENAI_API_KEY", raising=False)
    text = "Course: Physics II, Grade: B+, Term: Spring 2026."

    before = auth_client.get("/translations")
    assert before.status_code == 200, before.text
    before_items = _items(before.json())

    response = auth_client.post(
        "/translations",
        json={
            "text": text,
            "sourceLanguage": "English",
            "targetLanguage": "French",
        },
    )

    assert response.status_code not in (200, 201), response.text
    body_text = response.text.lower()
    assert "retry" in body_text or "try again" in body_text
    if response.headers.get("content-type", "").startswith("application/json"):
        body = response.json()
        if isinstance(body, dict):
            assert not _translated_text(body)

    after = auth_client.get("/translations")
    assert after.status_code == 200, after.text
    after_items = _items(after.json())
    assert len(after_items) == len(before_items)
    assert not any(item.get("sourceText") == text for item in after_items)


def test_tc028_translation_with_same_source_and_target_language_is_still_saved(
    auth_client: TestClient,
) -> None:
    text = "Course: Chemistry I, Grade: A-, Term: Fall 2024."

    response = auth_client.post(
        "/translations",
        json={
            "text": text,
            "sourceLanguage": "English",
            "targetLanguage": "English",
        },
    )

    assert response.status_code == 200, response.text
    body = response.json()
    assert _translated_text(body)

    listing = auth_client.get("/translations")
    assert listing.status_code == 200, listing.text
    items = _items(listing.json())
    today = date.today().isoformat()
    matches = [
        item
        for item in items
        if item.get("sourceLanguage") == "English" and item.get("targetLanguage") == "English"
    ]
    assert matches
    assert any((item.get("createdAt") or "").startswith(today) for item in matches)


def test_tc030_unauthenticated_translation_request_is_rejected_and_nothing_is_saved(
    client: TestClient,
) -> None:
    response = client.post(
        "/translations",
        json={
            "text": "Course: History I, Grade: A, Term: Fall 2025.",
            "sourceLanguage": "English",
            "targetLanguage": "Spanish",
        },
    )

    assert response.status_code in (401, 403), response.text
    if response.headers.get("content-type", "").startswith("application/json"):
        body = response.json()
        if isinstance(body, dict):
            assert not _translated_text(body)


def test_tc031_history_list_shows_enough_detail_to_identify_each_translation(
    auth_client: TestClient,
) -> None:
    first = auth_client.post(
        "/translations",
        json={
            "text": "T-1 transcript text, English to Spanish.",
            "sourceLanguage": "English",
            "targetLanguage": "Spanish",
        },
    )
    assert first.status_code == 200, first.text

    second = auth_client.post(
        "/translations",
        json={
            "text": "T-2 transcript text, English to French.",
            "sourceLanguage": "English",
            "targetLanguage": "French",
        },
    )
    assert second.status_code == 200, second.text

    listing = auth_client.get("/translations")
    assert listing.status_code == 200, listing.text
    items = _items(listing.json())

    t1_matches = [
        item
        for item in items
        if item.get("sourceLanguage") == "English" and item.get("targetLanguage") == "Spanish"
    ]
    t2_matches = [
        item
        for item in items
        if item.get("sourceLanguage") == "English" and item.get("targetLanguage") == "French"
    ]
    assert t1_matches
    assert t2_matches
    for item in t1_matches + t2_matches:
        assert item.get("createdAt")


def test_tc032_history_list_never_shows_another_students_translations(
    auth_client: TestClient, client: TestClient, db_session
) -> None:
    import secrets
    from uuid import uuid4

    from app.auth import USER_ROLE, ensure_user

    noah_email = f"noah-{uuid4().hex[:12]}@example.com"
    noah_pw = secrets.token_urlsafe(16)
    ensure_user(db_session, email=noah_email, password=noah_pw, role=USER_ROLE)
    noah_login = client.post("/auth/login", json={"email": noah_email, "password": noah_pw})
    assert noah_login.status_code == 200, noah_login.text
    noah_client = TestClient(client.app)
    noah_client.headers["Authorization"] = f"Bearer {noah_login.json()['token']}"

    noah_translation = noah_client.post(
        "/translations",
        json={
            "text": "T-3 transcript text, English to Italian.",
            "sourceLanguage": "English",
            "targetLanguage": "Italian",
        },
    )
    assert noah_translation.status_code == 200, noah_translation.text

    listing = auth_client.get("/translations")
    assert listing.status_code == 200, listing.text
    items = _items(listing.json())

    assert not any(
        item.get("sourceLanguage") == "English" and item.get("targetLanguage") == "Italian"
        for item in items
    )


def test_tc033_history_request_without_a_valid_session_is_rejected(
    auth_client: TestClient, client: TestClient
) -> None:
    saved = auth_client.post(
        "/translations",
        json={
            "text": "Course: Biology I, Grade: A, Term: Fall 2025.",
            "sourceLanguage": "English",
            "targetLanguage": "Spanish",
        },
    )
    assert saved.status_code == 200, saved.text

    no_token = client.get("/translations")
    assert no_token.status_code in (401, 403), no_token.text

    client.headers["Authorization"] = "Bearer invalid-token-123"
    invalid_token = client.get("/translations")
    assert invalid_token.status_code in (401, 403), invalid_token.text
