"""OpenAI-backed machine translation (US-006).

`translate_text` sends the transcript text to OpenAI's chat completion API with a system
prompt that asks for the wording to be translated while every grade, GPA or numeric score
is reproduced exactly as given (AC-014, AC-015): this module never rewrites those figures
itself, it only instructs the model not to.

Fails safely (AC-016, AC-017, NFR-006): a missing or invalid `OPENAI_API_KEY` raises
`TranslationServiceUnconfigured`; an unreachable service or any other API error raises
`TranslationServiceError`. Either way the router that calls this module saves nothing and
returns a retryable failure instead of a partial result.
"""

import os

import openai

# Supported source/target languages (AC-014, and "invalid language" rejection): a fixed,
# known list so an unsupported or made-up value (e.g. "Klingon") is rejected before the
# translation service is ever called.
SUPPORTED_LANGUAGES = frozenset(
    {
        "english",
        "spanish",
        "french",
        "german",
        "italian",
        "portuguese",
        "japanese",
        "korean",
        "chinese",
        "arabic",
        "russian",
        "hindi",
        "dutch",
        "swedish",
        "polish",
        "turkish",
        "vietnamese",
        "thai",
        "greek",
        "hebrew",
    }
)

_MODEL = os.getenv("OPENAI_TRANSLATION_MODEL", "gpt-4o-mini")

_SYSTEM_PROMPT = (
    "You are a transcript translation assistant. Translate the student's transcript "
    "text from {source} to {target}. Translate only the wording: never convert, "
    "recalculate, round, or otherwise alter any grade, GPA, or numeric score between "
    "grading systems. Reproduce every number, letter grade, and grading-system figure "
    "exactly as given in the source text. Reply with only the translated text."
)


class TranslationServiceError(Exception):
    """The OpenAI service was unreachable or returned an error (AC-016, NFR-006)."""


class TranslationServiceUnconfigured(Exception):
    """No valid OPENAI_API_KEY is configured (AC-017, NFR-006)."""


def is_supported_language(name: str) -> bool:
    """True when `name` is one of the fixed, known languages, case-insensitively."""
    return bool(name) and name.strip().lower() in SUPPORTED_LANGUAGES


def _client() -> openai.OpenAI:
    api_key = os.getenv("OPENAI_API_KEY", "").strip()
    if not api_key:
        raise TranslationServiceUnconfigured("OPENAI_API_KEY is not configured.")
    return openai.OpenAI(api_key=api_key)


def translate_text(text: str, source_language: str, target_language: str) -> str:
    """Translates `text`'s wording from `source_language` to `target_language` (AC-014).

    Raises `TranslationServiceUnconfigured` when no valid API key is configured
    (AC-017), and `TranslationServiceError` when the service is unreachable, errors, or
    returns nothing usable (AC-016). Never saves or returns a partial result itself:
    that is the caller's job, on a clean return from this function only.
    """
    client = _client()
    try:
        completion = client.chat.completions.create(
            model=_MODEL,
            messages=[
                {
                    "role": "system",
                    "content": _SYSTEM_PROMPT.format(
                        source=source_language, target=target_language
                    ),
                },
                {"role": "user", "content": text},
            ],
        )
    except openai.AuthenticationError as exc:
        # A configured key that OpenAI itself rejects is, from the student's and the
        # operator's point of view, the same as none configured at all (AC-017).
        raise TranslationServiceUnconfigured("OPENAI_API_KEY was rejected by OpenAI.") from exc
    except openai.APIError as exc:
        raise TranslationServiceError("The translation service failed.") from exc

    choices = completion.choices if completion is not None else None
    translated = choices[0].message.content if choices else None
    if not translated or not translated.strip():
        raise TranslationServiceError("The translation service returned no text.")
    return translated.strip()
