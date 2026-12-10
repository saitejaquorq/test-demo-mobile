"""Reading and copying the translated transcript on screen, proved against US-008's
acceptance criteria.

Each test carries its test case's ID (TESTING.md) so the platform can match it to the
test case sheet. The backend's models are off limits to this test, so translations are
made and read only through the public /translations endpoints.
"""

from fastapi.testclient import TestClient


def _translated_text(body: dict) -> str | None:
    return body.get("translatedText") or body.get("translation") or body.get("resultText")


def test_tc055_translated_text_is_returned_readable_and_unchanged_on_retrieval(
    auth_client: TestClient,
) -> None:
    text = "Universidad Central, Licenciatura en Derecho, promedio 8.7"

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
    translated = _translated_text(body)
    assert translated
    assert translated.strip() != ""

    translation_id = body.get("id")
    assert translation_id

    detail = auth_client.get(f"/translations/{translation_id}")
    assert detail.status_code == 200, detail.text
    detail_body = detail.json()
    detail_translated = _translated_text(detail_body)

    assert detail_translated == translated


def test_tc057_full_translated_text_returned_without_truncation(auth_client: TestClient) -> None:
    final_sentence = "This concludes the academic transcript summary."
    filler_words = ["Lorem"] * 494  # 494 filler words + 6-word final sentence = 500 words.
    text = " ".join(filler_words) + " " + final_sentence
    assert len(text.split()) == 500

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

    translated_word_count = len(translated.split())
    assert 450 <= translated_word_count <= 550

    # The source's final sentence ends with a period and is not cut mid-word; a
    # truncated translation would not end on a complete sentence.
    assert translated.strip().endswith(".")

    translation_id = body.get("id")
    assert translation_id

    detail = auth_client.get(f"/translations/{translation_id}")
    assert detail.status_code == 200, detail.text
    detail_body = detail.json()
    detail_translated = _translated_text(detail_body)

    assert detail_translated == translated
    assert len(detail_translated.split()) == translated_word_count
    assert detail_translated.strip().endswith(".")


def test_tc059_translation_data_clearly_marks_result_as_uncertified_machine_translation(
    auth_client: TestClient,
) -> None:
    text = "Instituto Tecnológico, Ingeniería Industrial"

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
    translated = _translated_text(body)
    assert translated

    created_text = response.text.lower()
    assert "machine" in created_text
    assert "certif" in created_text
    assert "notaris" in created_text or "notariz" in created_text

    translation_id = body.get("id")
    assert translation_id

    detail = auth_client.get(f"/translations/{translation_id}")
    assert detail.status_code == 200, detail.text
    detail_body = detail.json()
    assert _translated_text(detail_body) == translated

    detail_text = detail.text.lower()
    assert "machine" in detail_text
    assert "certif" in detail_text
    assert "notaris" in detail_text or "notariz" in detail_text


def test_tc060_downloaded_document_clearly_marks_result_as_uncertified_machine_translation(
    auth_client: TestClient,
) -> None:
    text = "Instituto Tecnológico, Ingeniería Industrial"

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
    translated = _translated_text(body)
    assert translated

    translation_id = body.get("id")
    assert translation_id

    document = auth_client.get(f"/translations/{translation_id}/document")
    assert document.status_code == 200, document.text
    assert document.headers.get("content-type", "").startswith("text/plain")

    document_text = document.text
    assert translated in document_text

    document_text_lower = document_text.lower()
    assert "machine" in document_text_lower
    assert "certif" in document_text_lower
    assert "notaris" in document_text_lower or "notariz" in document_text_lower
