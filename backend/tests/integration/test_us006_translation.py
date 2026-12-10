"""Machine translation of transcript text, proved against its acceptance criteria (US-006).

Each test carries its test case's ID (TESTING.md) so the platform can match it to the
test case sheet. The backend's models are off limits to this test, so translations are
made and read only through the public /translations endpoints.
"""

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


def test_tc045_successful_translation_of_transcript_text(auth_client: TestClient) -> None:
    text = (
        "Transcript of Maria Lopez, Bachelor of Science in Biology, GPA 3.8, "
        "Grade: A, graduated 2024."
    )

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
    translated = _translated_text(body)
    assert translated
    assert translated != text

    listing = auth_client.get("/translations")
    assert listing.status_code == 200, listing.text
    items = _items(listing.json())
    assert any(
        item.get("sourceLanguage") == "English" and item.get("targetLanguage") == "Spanish"
        for item in items
    )


def test_tc047_invalid_language_selection_rejected_without_calling_service(
    auth_client: TestClient,
) -> None:
    before = auth_client.get("/translations")
    assert before.status_code == 200, before.text
    before_count = len(_items(before.json()))

    response = auth_client.post(
        "/translations",
        json={
            "text": "Transcript of Omar Idris, Bachelor of Engineering, GPA 3.6.",
            "sourceLanguage": "English",
            "targetLanguage": "Klingon",
        },
    )

    assert response.status_code in (400, 422), response.text
    body_text = response.text.lower()
    assert "language" in body_text
    assert "invalid" in body_text or "not" in body_text or "unsupported" in body_text
    if response.headers.get("content-type", "").startswith("application/json"):
        body = response.json()
        assert not _translated_text(body) if isinstance(body, dict) else True

    after = auth_client.get("/translations")
    assert after.status_code == 200, after.text
    assert len(_items(after.json())) == before_count


def test_tc049_grades_and_gpa_are_not_converted_during_translation(
    auth_client: TestClient,
) -> None:
    text = (
        "Transcript of Maria Lopez, Bachelor of Science in Biology, GPA 3.8, "
        "Grade: A, graduated 2024."
    )

    response = auth_client.post(
        "/translations",
        json={
            "text": text,
            "sourceLanguage": "English",
            "targetLanguage": "French",
        },
    )

    assert response.status_code == 200, response.text
    body = response.json()
    translated = _translated_text(body)
    assert translated

    translation_id = body.get("id")
    assert translation_id

    detail = auth_client.get(f"/translations/{translation_id}")
    assert detail.status_code == 200, detail.text
    detail_body = detail.json()
    detail_translated = _translated_text(detail_body) or detail_body.get("translatedText")

    assert "3.8" in detail_translated
    assert "A" in detail_translated


def test_tc051_translation_service_unavailable_fails_safely_with_no_save(
    auth_client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setenv("OPENAI_API_KEY", "sk-test-invalid-key-does-not-exist")

    before = auth_client.get("/translations")
    assert before.status_code == 200, before.text
    before_count = len(_items(before.json()))

    response = auth_client.post(
        "/translations",
        json={
            "text": "Transcript of Carlos Diaz, Associate Degree in Nursing, GPA 3.5.",
            "sourceLanguage": "English",
            "targetLanguage": "Spanish",
        },
    )

    assert response.status_code not in (200, 201), response.text
    body_text = response.text.lower()
    assert "retry" in body_text or "try again" in body_text or "could not" in body_text

    after = auth_client.get("/translations")
    assert after.status_code == 200, after.text
    assert len(_items(after.json())) == before_count


def test_tc053_missing_api_key_causes_a_safe_failure_with_no_partial_result(
    auth_client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.delenv("OPENAI_API_KEY", raising=False)

    before = auth_client.get("/translations")
    assert before.status_code == 200, before.text
    before_count = len(_items(before.json()))

    response = auth_client.post(
        "/translations",
        json={
            "text": "Transcript of Nadia Hassan, Bachelor of Arts in History, GPA 3.2.",
            "sourceLanguage": "English",
            "targetLanguage": "Portuguese",
        },
    )

    assert response.status_code not in (200, 201), response.text
    if response.headers.get("content-type", "").startswith("application/json"):
        body = response.json()
        if isinstance(body, dict):
            assert not _translated_text(body)

    after = auth_client.get("/translations")
    assert after.status_code == 200, after.text
    assert len(_items(after.json())) == before_count
