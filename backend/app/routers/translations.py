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

from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth import User, current_user
from app.database import get_db
from app.errors import (
    TRANSLATION_INVALID_LANGUAGE,
    TRANSLATION_LANGUAGE_REQUIRED,
    TRANSLATION_SAME_LANGUAGE,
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
    if source_language.lower() == target_language.lower():
        raise HTTPException(
            TRANSLATION_SAME_LANGUAGE.status_code, TRANSLATION_SAME_LANGUAGE.message
        )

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

    record = Translation(
        id=str(uuid4()),
        user_id=str(user.id),
        source_language=source_language,
        target_language=target_language,
        source_text=text,
        translated_text=translated,
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    return TranslationRead.model_validate(record)
