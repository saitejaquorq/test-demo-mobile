"""Source and target language selection, proved against its acceptance criteria (US-005).

Each test carries its test case's ID (TESTING.md) so the platform can match it to the
test case sheet. The backend's models are off limits to this test, so translations are
made and read only through the public /translations endpoints.
"""

from fastapi.testclient import TestClient


def _items(response_json: object) -> list:
    return (
        response_json.get("items", response_json)
        if isinstance(response_json, dict)
        else response_json
    )


def test_tc036_multiple_distinct_language_pairs_accepted(auth_client: TestClient) -> None:
    text = "This is a sample transcript about mathematics coursework."
    pairs = [
        ("French", "Spanish"),
        ("German", "Japanese"),
        ("Italian", "Korean"),
    ]

    for source, target in pairs:
        response = auth_client.post(
            "/translations",
            json={"text": text, "sourceLanguage": source, "targetLanguage": target},
        )

        assert response.status_code == 200, response.text
        body = response.json()
        translated = body.get("translatedText") or body.get("translation") or body.get("resultText")
        assert translated

    listing = auth_client.get("/translations")
    assert listing.status_code == 200, listing.text
    items = _items(listing.json())
    for source, target in pairs:
        assert any(
            item.get("sourceLanguage") == source and item.get("targetLanguage") == target
            for item in items
        )


def test_tc038_translation_rejected_when_no_languages_chosen(auth_client: TestClient) -> None:
    before = auth_client.get("/translations")
    assert before.status_code == 200, before.text
    before_count = len(_items(before.json()))

    response = auth_client.post(
        "/translations",
        json={"text": "Transcript about chemistry labs."},
    )

    assert response.status_code in (400, 422), response.text
    body_text = response.text.lower()
    assert "language" in body_text
    assert "both" in body_text or ("source" in body_text and "target" in body_text)

    after = auth_client.get("/translations")
    assert after.status_code == 200, after.text
    assert len(_items(after.json())) == before_count


def test_tc039_translation_rejected_when_target_language_missing(auth_client: TestClient) -> None:
    before = auth_client.get("/translations")
    assert before.status_code == 200, before.text
    before_count = len(_items(before.json()))

    response = auth_client.post(
        "/translations",
        json={"text": "Transcript about chemistry labs.", "sourceLanguage": "French"},
    )

    assert response.status_code in (400, 422), response.text
    body_text = response.text.lower()
    assert "target" in body_text
    assert "language" in body_text

    after = auth_client.get("/translations")
    assert after.status_code == 200, after.text
    assert len(_items(after.json())) == before_count


def test_tc040_translation_rejected_when_source_language_missing(auth_client: TestClient) -> None:
    before = auth_client.get("/translations")
    assert before.status_code == 200, before.text
    before_count = len(_items(before.json()))

    response = auth_client.post(
        "/translations",
        json={"text": "Transcript about chemistry labs.", "targetLanguage": "Spanish"},
    )

    assert response.status_code in (400, 422), response.text
    body_text = response.text.lower()
    assert "source" in body_text
    assert "language" in body_text

    after = auth_client.get("/translations")
    assert after.status_code == 200, after.text
    assert len(_items(after.json())) == before_count


def test_tc042_same_source_and_target_language_triggers_warning(auth_client: TestClient) -> None:
    before = auth_client.get("/translations")
    assert before.status_code == 200, before.text
    before_count = len(_items(before.json()))

    response = auth_client.post(
        "/translations",
        json={
            "text": "Transcript about world history.",
            "sourceLanguage": "French",
            "targetLanguage": "French",
        },
    )

    assert response.status_code in (400, 409, 422), response.text
    body_text = response.text.lower()
    assert "same" in body_text
    assert "language" in body_text
    translated = (
        response.json().get("translatedText")
        if response.headers.get("content-type", "").startswith("application/json")
        else None
    )
    assert not translated

    after = auth_client.get("/translations")
    assert after.status_code == 200, after.text
    assert len(_items(after.json())) == before_count
