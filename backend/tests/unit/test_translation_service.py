"""Unit tests for app.translation_service (US-006): the OpenAI integration itself.

Each test is named after the acceptance criterion it covers. The OpenAI client is
replaced with a stub (monkeypatch on `openai.OpenAI`), so these never touch the network.
"""

from types import SimpleNamespace

import httpx
import openai
import pytest

from app import translation_service as svc


def _completion(text: str) -> SimpleNamespace:
    message = SimpleNamespace(content=text)
    choice = SimpleNamespace(message=message)
    return SimpleNamespace(choices=[choice])


class _StubChatCompletions:
    def __init__(self, result=None, error: Exception | None = None):
        self._result = result
        self._error = error
        self.calls: list[dict] = []

    def create(self, **kwargs):
        self.calls.append(kwargs)
        if self._error is not None:
            raise self._error
        return self._result


class _StubClient:
    def __init__(self, chat_completions: _StubChatCompletions):
        self.chat = SimpleNamespace(completions=chat_completions)


def _patch_client(monkeypatch: pytest.MonkeyPatch, stub: _StubChatCompletions) -> None:
    def _fake_openai_client(**kwargs):
        return _StubClient(stub)

    monkeypatch.setattr(svc.openai, "OpenAI", _fake_openai_client)


def test_ac014_sends_text_to_openai_and_returns_the_translated_text(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.setenv("OPENAI_API_KEY", "a-configured-key")
    stub = _StubChatCompletions(result=_completion(" Texto traducido. "))
    _patch_client(monkeypatch, stub)

    result = svc.translate_text("Some transcript text.", "English", "Spanish")

    assert result == "Texto traducido."
    assert len(stub.calls) == 1
    messages = stub.calls[0]["messages"]
    assert messages[-1] == {"role": "user", "content": "Some transcript text."}


def test_ac015_system_prompt_instructs_preserving_grades_and_gpa(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.setenv("OPENAI_API_KEY", "a-configured-key")
    stub = _StubChatCompletions(result=_completion("Translated wording, GPA 3.8, Grade A."))
    _patch_client(monkeypatch, stub)

    svc.translate_text("GPA 3.8, Grade A.", "English", "French")

    system_message = stub.calls[0]["messages"][0]
    assert system_message["role"] == "system"
    content = system_message["content"].lower()
    assert "grade" in content
    assert "gpa" in content
    assert "never convert" in content or "not convert" in content or "exactly as given" in content


def test_ac016_a_service_error_raises_translation_service_error(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.setenv("OPENAI_API_KEY", "a-configured-key")
    request = httpx.Request("POST", "https://api.openai.com/v1/chat/completions")
    error = openai.APIConnectionError(message="could not connect", request=request)
    stub = _StubChatCompletions(error=error)
    _patch_client(monkeypatch, stub)

    with pytest.raises(svc.TranslationServiceError):
        svc.translate_text("Some transcript text.", "English", "Spanish")


def test_ac016_an_empty_result_raises_translation_service_error(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.setenv("OPENAI_API_KEY", "a-configured-key")
    stub = _StubChatCompletions(result=_completion("   "))
    _patch_client(monkeypatch, stub)

    with pytest.raises(svc.TranslationServiceError):
        svc.translate_text("Some transcript text.", "English", "Spanish")


def test_ac017_no_api_key_configured_raises_unconfigured_without_calling_openai(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.delenv("OPENAI_API_KEY", raising=False)
    stub = _StubChatCompletions(result=_completion("should never be reached"))
    _patch_client(monkeypatch, stub)

    with pytest.raises(svc.TranslationServiceUnconfigured):
        svc.translate_text("Some transcript text.", "English", "Spanish")

    assert stub.calls == []


def test_ac017_an_api_key_openai_rejects_raises_unconfigured(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.setenv("OPENAI_API_KEY", "a-configured-but-rejected-key")
    request = httpx.Request("POST", "https://api.openai.com/v1/chat/completions")
    response = httpx.Response(401, request=request, json={"error": {"message": "invalid"}})
    error = openai.AuthenticationError("invalid api key", response=response, body=None)
    stub = _StubChatCompletions(error=error)
    _patch_client(monkeypatch, stub)

    with pytest.raises(svc.TranslationServiceUnconfigured):
        svc.translate_text("Some transcript text.", "English", "Spanish")


def test_ac014_is_supported_language_accepts_known_languages_case_insensitively() -> None:
    assert svc.is_supported_language("English")
    assert svc.is_supported_language("spanish")
    assert svc.is_supported_language("  French  ")


def test_ac014_is_supported_language_rejects_unknown_or_empty_values() -> None:
    assert not svc.is_supported_language("Klingon")
    assert not svc.is_supported_language("")


def test_ac031_transcript_text_is_sent_only_to_the_configured_openai_client(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """`translate_text` builds exactly one client (the configured OpenAI one) and makes
    exactly one call on it, carrying the transcript text, no other outbound destination."""
    monkeypatch.setenv("OPENAI_API_KEY", "a-configured-key")
    stub = _StubChatCompletions(result=_completion("Texto traducido."))
    client_calls: list[dict] = []

    def _fake_openai_client(**kwargs):
        client_calls.append(kwargs)
        return _StubClient(stub)

    monkeypatch.setattr(svc.openai, "OpenAI", _fake_openai_client)

    transcript = "Official transcript for Alice Lee, Fall 2025"
    svc.translate_text(transcript, "English", "Spanish")

    # Exactly one client built, against the configured key, no other destination.
    assert len(client_calls) == 1
    assert client_calls[0]["api_key"] == "a-configured-key"
    # Exactly one outbound call was made, and it is the one carrying the transcript text.
    assert len(stub.calls) == 1
    assert stub.calls[0]["messages"][-1]["content"] == transcript


def test_ac031_transcript_text_is_never_logged(
    monkeypatch: pytest.MonkeyPatch, caplog: pytest.LogCaptureFixture
) -> None:
    """Nothing in `translate_text` writes the transcript text to the log: it reaches the
    translation API only, never any other sink."""
    monkeypatch.setenv("OPENAI_API_KEY", "a-configured-key")
    stub = _StubChatCompletions(result=_completion("Texto traducido."))
    _patch_client(monkeypatch, stub)

    transcript = "Official transcript for Alice Lee, Fall 2025"
    with caplog.at_level("DEBUG"):
        svc.translate_text(transcript, "English", "Spanish")

    assert transcript not in caplog.text
