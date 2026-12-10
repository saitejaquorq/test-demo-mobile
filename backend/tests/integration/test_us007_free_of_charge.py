"""Free-of-charge use of the app, proved against its acceptance criteria (US-007).

Each test carries its test case's ID (TESTING.md) so the platform can match it to the
test case sheet. The backend's models are off limits to this test, so every check is
made through the public endpoints: signup, translations and their document/delete routes.
"""

import secrets

from fastapi.testclient import TestClient


def _signup_password() -> str:
    """A password that always meets the stated requirement: 8+ chars, a letter, a digit."""
    return secrets.token_urlsafe(16) + "Aa1"


def _translated_text(body: dict) -> str | None:
    return body.get("translatedText") or body.get("translation") or body.get("resultText")


def _items(response_json: object) -> list:
    return (
        response_json.get("items", response_json)
        if isinstance(response_json, dict)
        else response_json
    )


def test_tc080_signup_completes_with_no_payment_details_requested(client: TestClient) -> None:
    email = "ana@example.com"
    pw = _signup_password()

    response = client.post("/auth/signup", json={"email": email, "password": pw})

    assert response.status_code == 200, response.text
    body = response.json()
    assert body.get("token")

    body_text = response.text.lower()
    for forbidden in ("card", "payment", "subscription", "billing"):
        assert forbidden not in body_text

    assert response.status_code != 402


def test_tc081_translation_request_succeeds_without_any_payment_requirement(
    auth_client: TestClient,
) -> None:
    text = "Introduction to Computer Science"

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
    assert _translated_text(body)

    body_text = response.text.lower()
    for forbidden in ("card", "payment", "subscription", "billing"):
        assert forbidden not in body_text

    assert response.status_code != 402

    listing = auth_client.get("/translations")
    assert listing.status_code == 200, listing.text
    items = _items(listing.json())
    assert any(
        item.get("sourceLanguage") == "English" and item.get("targetLanguage") == "French"
        for item in items
    )


def test_tc082_viewing_saved_translation_history_requires_no_payment(
    auth_client: TestClient,
) -> None:
    created = auth_client.post(
        "/translations",
        json={
            "text": "Introduction to Computer Science",
            "sourceLanguage": "English",
            "targetLanguage": "French",
        },
    )
    assert created.status_code == 200, created.text

    response = auth_client.get("/translations")

    assert response.status_code == 200, response.text
    items = _items(response.json())
    assert items

    body_text = response.text.lower()
    for forbidden in ("card", "payment", "subscription", "billing"):
        assert forbidden not in body_text

    assert response.status_code != 402


def test_tc083_downloading_a_translated_document_requires_no_payment(
    auth_client: TestClient,
) -> None:
    created = auth_client.post(
        "/translations",
        json={
            "text": "Introduction to Computer Science",
            "sourceLanguage": "English",
            "targetLanguage": "French",
        },
    )
    assert created.status_code == 200, created.text
    translation_id = created.json().get("id")
    assert translation_id

    response = auth_client.get(f"/translations/{translation_id}/document")

    assert response.status_code == 200, response.text
    assert response.headers.get("content-type", "").startswith("text/plain")

    body_text = response.text.lower()
    for forbidden in ("card", "payment", "subscription", "billing"):
        assert forbidden not in body_text

    assert response.status_code != 402


def test_tc084_deleting_a_saved_translation_requires_no_payment(auth_client: TestClient) -> None:
    created = auth_client.post(
        "/translations",
        json={
            "text": "Introduction to Computer Science",
            "sourceLanguage": "English",
            "targetLanguage": "French",
        },
    )
    assert created.status_code == 200, created.text
    translation_id = created.json().get("id")
    assert translation_id

    response = auth_client.delete(f"/translations/{translation_id}")

    assert response.status_code in (200, 204), response.text

    body_text = response.text.lower()
    for forbidden in ("card", "payment", "subscription", "billing"):
        assert forbidden not in body_text

    assert response.status_code != 402

    listing = auth_client.get("/translations")
    assert listing.status_code == 200, listing.text
    items = _items(listing.json())
    assert not any(item.get("id") == translation_id for item in items)
