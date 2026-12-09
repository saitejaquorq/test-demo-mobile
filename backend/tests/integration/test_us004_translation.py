"""Translation input endpoints, proved against their acceptance criteria (US-004).

Each test carries its test case's ID (TESTING.md) so the platform can match it to the
test case sheet. The backend's models are off limits to this test, so translations are
made and read only through the public /translations endpoints.
"""

from fastapi.testclient import TestClient


def test_tc020_submit_typed_transcript_text_for_translation(auth_client: TestClient) -> None:
    text = "El estudiante completó los cursos de matemáticas y física."

    response = auth_client.post(
        "/translations",
        json={
            "text": text,
            "sourceLanguage": "Spanish",
            "targetLanguage": "English",
        },
    )

    assert response.status_code == 200, response.text
    body = response.json()
    assert body["text"] == text or body.get("sourceText") == text
    translated = body.get("translatedText") or body.get("translation") or body.get("resultText")
    assert translated
    assert translated != text

    listing = auth_client.get("/translations")
    assert listing.status_code == 200, listing.text
    items = listing.json()
    items = items.get("items", items) if isinstance(items, dict) else items
    assert any(
        item.get("sourceLanguage") == "Spanish" and item.get("targetLanguage") == "English"
        for item in items
    )


def test_tc022_reject_a_file_upload_instead_of_typed_text(auth_client: TestClient) -> None:
    before = auth_client.get("/translations")
    assert before.status_code == 200, before.text
    before_items = before.json()
    before_items = (
        before_items.get("items", before_items) if isinstance(before_items, dict) else before_items
    )
    before_count = len(before_items)

    response = auth_client.post(
        "/translations",
        data={"sourceLanguage": "Spanish", "targetLanguage": "English"},
        files={
            "file": ("transcript-scan.pdf", b"%PDF-1.4 fake scanned transcript", "application/pdf")
        },
    )

    assert response.status_code in (400, 422), response.text
    body_text = response.text.lower()
    assert "text" in body_text
    assert "required" in body_text

    after = auth_client.get("/translations")
    assert after.status_code == 200, after.text
    after_items = after.json()
    after_items = (
        after_items.get("items", after_items) if isinstance(after_items, dict) else after_items
    )
    assert len(after_items) == before_count


def test_tc024_reject_translation_request_with_empty_text(auth_client: TestClient) -> None:
    before = auth_client.get("/translations")
    assert before.status_code == 200, before.text
    before_items = before.json()
    before_items = (
        before_items.get("items", before_items) if isinstance(before_items, dict) else before_items
    )
    before_count = len(before_items)

    response = auth_client.post(
        "/translations",
        json={
            "text": "",
            "sourceLanguage": "Spanish",
            "targetLanguage": "English",
        },
    )

    assert response.status_code in (400, 422), response.text
    body_text = response.text.lower()
    assert "text" in body_text
    assert "required" in body_text

    after = auth_client.get("/translations")
    assert after.status_code == 200, after.text
    after_items = after.json()
    after_items = (
        after_items.get("items", after_items) if isinstance(after_items, dict) else after_items
    )
    assert len(after_items) == before_count
