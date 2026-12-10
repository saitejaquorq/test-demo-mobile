"""Saved translation privacy, proved against its acceptance criteria (US-013).

Each test carries its test case's ID (TESTING.md) so the platform can match it to the
test case sheet. The backend's models are off limits to this test, so translations are
made and read only through the public /translations endpoints, except where a test must
observe outbound network calls (TC-094), for which it reaches into
`app.translation_service` the way the kit's own unit tests do.
"""

import secrets
from types import SimpleNamespace
from uuid import uuid4

import httpx
from fastapi.testclient import TestClient

from app import translation_service as svc
from app.auth import USER_ROLE, ensure_user


def _items(response_json: object) -> list:
    return (
        response_json.get("items", response_json)
        if isinstance(response_json, dict)
        else response_json
    )


def _translated_text(body: dict) -> str | None:
    return body.get("translatedText") or body.get("translation") or body.get("resultText")


def _signed_in_client(client: TestClient, db_session, email_prefix: str) -> TestClient:
    email = f"{email_prefix}-{uuid4().hex[:12]}@example.com"
    pw = secrets.token_urlsafe(16)
    ensure_user(db_session, email=email, password=pw, role=USER_ROLE)
    login = client.post("/auth/login", json={"email": email, "password": pw})
    assert login.status_code == 200, login.text
    new_client = TestClient(client.app)
    new_client.headers["Authorization"] = f"Bearer {login.json()['token']}"
    return new_client


def test_tc087_another_student_cannot_fetch_my_saved_translation_by_id(
    auth_client: TestClient, client: TestClient, db_session
) -> None:
    alice_client = auth_client
    created = alice_client.post(
        "/translations",
        json={
            "text": "Transcript for Alice",
            "sourceLanguage": "English",
            "targetLanguage": "French",
        },
    )
    assert created.status_code == 200, created.text
    translation_id = created.json()["id"]

    bob_client = _signed_in_client(client, db_session, "bob")

    response = bob_client.get(f"/translations/{translation_id}")

    assert response.status_code in (403, 404), response.text
    assert "Transcript for Alice" not in response.text

    still_there = alice_client.get(f"/translations/{translation_id}")
    assert still_there.status_code == 200, still_there.text
    assert still_there.json().get("sourceText") == "Transcript for Alice"


def test_tc088_another_students_history_list_never_contains_my_translations(
    auth_client: TestClient, client: TestClient, db_session
) -> None:
    alice_client = auth_client
    created = alice_client.post(
        "/translations",
        json={
            "text": "Transcript for Alice",
            "sourceLanguage": "English",
            "targetLanguage": "French",
        },
    )
    assert created.status_code == 200, created.text
    translation_id = created.json()["id"]

    bob_client = _signed_in_client(client, db_session, "bob")

    listing = bob_client.get("/translations")
    assert listing.status_code == 200, listing.text
    items = _items(listing.json())

    assert not any(item.get("id") == translation_id for item in items)
    assert not any(
        item.get("sourceLanguage") == "English"
        and item.get("targetLanguage") == "French"
        and item.get("id") == translation_id
        for item in items
    )

    alice_listing = alice_client.get("/translations")
    assert alice_listing.status_code == 200, alice_listing.text
    alice_items = _items(alice_listing.json())
    assert any(item.get("id") == translation_id for item in alice_items)


def test_tc089_another_student_cannot_download_my_saved_translation_document(
    auth_client: TestClient, client: TestClient, db_session
) -> None:
    alice_client = auth_client
    created = alice_client.post(
        "/translations",
        json={
            "text": "Transcript for Alice",
            "sourceLanguage": "English",
            "targetLanguage": "French",
        },
    )
    assert created.status_code == 200, created.text
    translation_id = created.json()["id"]

    bob_client = _signed_in_client(client, db_session, "bob")

    response = bob_client.get(f"/translations/{translation_id}/document")

    assert response.status_code in (403, 404), response.text
    assert "Transcript for Alice" not in response.text

    still_downloadable = alice_client.get(f"/translations/{translation_id}/document")
    assert still_downloadable.status_code == 200, still_downloadable.text


def test_tc091_listing_saved_translations_without_signing_in_is_rejected(
    auth_client: TestClient, client: TestClient
) -> None:
    created = auth_client.post(
        "/translations",
        json={
            "text": "Transcript for Alice",
            "sourceLanguage": "English",
            "targetLanguage": "French",
        },
    )
    assert created.status_code == 200, created.text

    response = client.get("/translations")

    assert response.status_code in (401, 403), response.text
    if response.headers.get("content-type", "").startswith("application/json"):
        body = response.json()
        if isinstance(body, dict):
            assert not _items(body)


def test_tc092_opening_a_specific_saved_translation_without_signing_in_is_rejected(
    auth_client: TestClient, client: TestClient
) -> None:
    created = auth_client.post(
        "/translations",
        json={
            "text": "Transcript for Alice",
            "sourceLanguage": "English",
            "targetLanguage": "French",
        },
    )
    assert created.status_code == 200, created.text
    translation_id = created.json()["id"]

    response = client.get(f"/translations/{translation_id}")

    assert response.status_code in (401, 403), response.text
    assert "Transcript for Alice" not in response.text


def test_tc094_transcript_text_is_sent_only_to_the_translation_service(
    auth_client: TestClient, monkeypatch
) -> None:
    text = "Official transcript for Alice Lee, Fall 2025"
    outbound_hosts: list[str] = []

    def _record_send(self, request, *args, **kwargs):
        outbound_hosts.append(request.url.host)
        raise AssertionError(
            f"unexpected outbound network call to {request.url} during translation"
        )

    monkeypatch.setattr(httpx.Client, "send", _record_send, raising=True)
    monkeypatch.setattr(httpx.AsyncClient, "send", _record_send, raising=True)

    calls: list[dict] = []

    def _fake_openai_client(**kwargs):
        def _create(**create_kwargs):
            calls.append(create_kwargs)
            message = SimpleNamespace(content="Texto traducido para Alice Lee.")
            choice = SimpleNamespace(message=message)
            return SimpleNamespace(choices=[choice])

        chat = SimpleNamespace(completions=SimpleNamespace(create=_create))
        return SimpleNamespace(chat=chat)

    monkeypatch.setattr(svc.openai, "OpenAI", _fake_openai_client)

    response = auth_client.post(
        "/translations",
        json={
            "text": text,
            "sourceLanguage": "English",
            "targetLanguage": "Spanish",
        },
    )

    assert response.status_code == 200, response.text
    assert _translated_text(response.json())

    assert len(calls) == 1
    sent_messages = calls[0]["messages"]
    assert any(text in message.get("content", "") for message in sent_messages)

    assert outbound_hosts == []
