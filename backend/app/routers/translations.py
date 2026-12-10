"""Translation endpoints (US-004): typed or pasted transcript text only.

AC-009: the workspace offers no upload or OCR option, and the API itself only ever
accepts typed or pasted text in the `text` field of a JSON body. A request that sends a
file instead (multipart/form-data, with or without a `text` field) is rejected the same
way an empty `text` is: a validation error naming the transcript text as required, and no
translation record is created.
"""

from typing import Annotated
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth import User, current_user
from app.database import get_db
from app.errors import TRANSLATION_TEXT_REQUIRED
from app.models import Translation
from app.schemas import TranslationRead

router = APIRouter(prefix="/translations", tags=["Translations"])


def _fake_translate(text: str, source_language: str, target_language: str) -> str:
    """Stands in for the real OpenAI call: deterministic, so it needs no network or key."""
    return f"[{target_language} translation of {source_language} text] {text}"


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


@router.post("")
async def create_translation(
    request: Request,
    user: Annotated[User, Depends(current_user)],
    db: Annotated[Session, Depends(get_db)],
) -> TranslationRead:
    """Translates typed or pasted transcript text (AC-009): no file or upload accepted."""
    payload = await _require_text_body(request)
    text = payload["text"].strip()
    source_language = str(payload.get("sourceLanguage") or payload.get("source_language") or "")
    target_language = str(payload.get("targetLanguage") or payload.get("target_language") or "")

    translated = _fake_translate(text, source_language, target_language)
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
