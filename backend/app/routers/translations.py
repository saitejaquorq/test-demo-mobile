"""Translation endpoints (US-004, US-005, US-006).

AC-009: the workspace offers no upload or OCR option, and the API itself only ever
accepts typed or pasted text in the `text` field of a JSON body. A request that sends a
file instead (multipart/form-data, with or without a `text` field) is rejected the same
way an empty `text` is: a validation error naming the transcript text as required, and no
translation record is created.

AC-014/AC-015/AC-016/AC-017: a valid request is sent to OpenAI (app/translation_service.py)
for its wording only, saved on success; any validation failure, service error or missing
API key fails safely, with nothing saved.
"""

from typing import Annotated
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from fastapi.responses import PlainTextResponse
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth import User, current_user
from app.database import get_db
from app.errors import (
    TRANSLATION_INVALID_LANGUAGE,
    TRANSLATION_LANGUAGE_REQUIRED,
    TRANSLATION_NOT_FOUND,
    TRANSLATION_SERVICE_ERROR,
    TRANSLATION_SERVICE_UNAVAILABLE,
    TRANSLATION_TEXT_REQUIRED,
)
from app.models import Translation
from app.schemas import TranslationRead
from app.translation_service import (
    TranslationServiceError,
    TranslationServiceUnconfigured,
    is_supported_language,
    translate_text,
)

router = APIRouter(prefix="/translations", tags=["Translations"])

# AC-021: every translation result (on screen and downloaded) must make clear it is an
# uncertified machine translation, not a certified or notarised official one. Appended to
# `translated_text` itself (rather than as a separate field) so it is part of the
# `TranslationRead.translatedText` the API spec already defines, and so it survives
# unchanged into both the detail view and the downloadable document.
_MACHINE_TRANSLATION_DISCLAIMER = "Machine translation: not certified or notarized."


async def _require_text_body(request: Request) -> dict:
    """The parsed JSON body, with a non-empty `text`.

    Raises the same validation error (AC-009's "typed or pasted text only", and the
    empty-text case) whether the body is not JSON at all (a file upload instead of text),
    or is JSON but its `text` is missing or blank.
    """
    content_type = request.headers.get("content-type", "")
    if "application/json" not in content_type:
        # A file upload (multipart/form-data) or any other non-JSON body: there is no
        # typed or pasted text here at all.
        raise HTTPException(
            TRANSLATION_TEXT_REQUIRED.status_code, TRANSLATION_TEXT_REQUIRED.message
        )
    try:
        payload = await request.json()
    except ValueError:
        raise HTTPException(
            TRANSLATION_TEXT_REQUIRED.status_code, TRANSLATION_TEXT_REQUIRED.message
        ) from None
    if not isinstance(payload, dict):
        raise HTTPException(
            TRANSLATION_TEXT_REQUIRED.status_code, TRANSLATION_TEXT_REQUIRED.message
        )
    text = payload.get("text")
    if not isinstance(text, str) or not text.strip():
        raise HTTPException(
            TRANSLATION_TEXT_REQUIRED.status_code, TRANSLATION_TEXT_REQUIRED.message
        )
    return payload


@router.get("")
def list_translations(
    user: Annotated[User, Depends(current_user)],
    db: Annotated[Session, Depends(get_db)],
) -> list[TranslationRead]:
    """The signed-in student's own saved translations, scoped to its owner."""
    rows = db.scalars(
        select(Translation)
        .where(Translation.user_id == str(user.id))
        .order_by(Translation.created_at.desc())
    ).all()
    return [TranslationRead.model_validate(row) for row in rows]


@router.post(
    "",
    responses={
        422: {"description": TRANSLATION_TEXT_REQUIRED.message},
        502: {"description": TRANSLATION_SERVICE_ERROR.message},
        503: {"description": TRANSLATION_SERVICE_UNAVAILABLE.message},
    },
)
async def create_translation(
    request: Request,
    user: Annotated[User, Depends(current_user)],
    db: Annotated[Session, Depends(get_db)],
) -> TranslationRead:
    """Translates typed or pasted transcript text via OpenAI (AC-009, AC-014).

    Validates the text and both languages before ever calling OpenAI (AC-014); fails
    safely with nothing saved when the service errors or has no API key configured
    (AC-016, AC-017).
    """
    payload = await _require_text_body(request)
    text = payload["text"].strip()
    source_language = str(
        payload.get("sourceLanguage") or payload.get("source_language") or ""
    ).strip()
    target_language = str(
        payload.get("targetLanguage") or payload.get("target_language") or ""
    ).strip()

    if not source_language or not target_language:
        raise HTTPException(
            TRANSLATION_LANGUAGE_REQUIRED.status_code, TRANSLATION_LANGUAGE_REQUIRED.message
        )
    if not is_supported_language(source_language) or not is_supported_language(target_language):
        raise HTTPException(
            TRANSLATION_INVALID_LANGUAGE.status_code, TRANSLATION_INVALID_LANGUAGE.message
        )
    # Same source and target language is only a warning (AC-024/TC-028, TC-042): the
    # translation still completes and is still saved to history with both languages.

    try:
        translated = translate_text(text, source_language, target_language)
    except TranslationServiceUnconfigured as exc:
        raise HTTPException(
            TRANSLATION_SERVICE_UNAVAILABLE.status_code, TRANSLATION_SERVICE_UNAVAILABLE.message
        ) from exc
    except TranslationServiceError as exc:
        raise HTTPException(
            TRANSLATION_SERVICE_ERROR.status_code, TRANSLATION_SERVICE_ERROR.message
        ) from exc

    translated_with_disclaimer = f"{translated}\n\n{_MACHINE_TRANSLATION_DISCLAIMER}"
    record = Translation(
        id=str(uuid4()),
        user_id=str(user.id),
        source_language=source_language,
        target_language=target_language,
        source_text=text,
        translated_text=translated_with_disclaimer,
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    return TranslationRead.model_validate(record)


def _owned_translation(translation_id: str, user: User, db: Session) -> Translation:
    """The translation `translation_id`, only when it belongs to `user` (AC-025)."""
    record = db.get(Translation, translation_id)
    if record is None or record.user_id != str(user.id):
        raise HTTPException(TRANSLATION_NOT_FOUND.status_code, TRANSLATION_NOT_FOUND.message)
    return record


@router.get(
    "/{translation_id}",
    responses={404: {"description": TRANSLATION_NOT_FOUND.message}},
)
def get_translation(
    translation_id: str,
    user: Annotated[User, Depends(current_user)],
    db: Annotated[Session, Depends(get_db)],
) -> TranslationRead:
    """A single saved translation, scoped to its owner (AC-019, AC-020, AC-021)."""
    record = _owned_translation(translation_id, user, db)
    return TranslationRead.model_validate(record)


@router.get(
    "/{translation_id}/document",
    responses={404: {"description": TRANSLATION_NOT_FOUND.message}},
)
def download_translation_document(
    translation_id: str,
    user: Annotated[User, Depends(current_user)],
    db: Annotated[Session, Depends(get_db)],
) -> PlainTextResponse:
    """The translated text as a downloadable plain-text document (AC-022, AC-023).

    The text already carries the uncertified-machine-translation disclaimer (added in
    `create_translation`), so the download states the same thing the screen does. Sent
    with a `Content-Disposition: attachment` header so the browser downloads it as a
    file rather than displaying it inline (AC-022).
    """
    record = _owned_translation(translation_id, user, db)
    headers = {"Content-Disposition": f'attachment; filename="translation-{translation_id}.txt"'}
    return PlainTextResponse(record.translated_text, media_type="text/plain", headers=headers)


@router.delete(
    "/{translation_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    responses={404: {"description": TRANSLATION_NOT_FOUND.message}},
)
def delete_translation(
    translation_id: str,
    user: Annotated[User, Depends(current_user)],
    db: Annotated[Session, Depends(get_db)],
) -> Response:
    """Delete one of the student's saved translations, scoped to its owner (AC-027, AC-028).

    Not found (unknown id or belonging to someone else) returns the same 404 as the
    other owner-scoped endpoints, so a student can never tell the two apart. Once
    deleted, the translation is gone permanently: it never reappears in history or by
    id, in this session or any later one (AC-028).
    """
    record = _owned_translation(translation_id, user, db)
    db.delete(record)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
