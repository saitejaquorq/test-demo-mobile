"""Pydantic request and response models.

One pair per entity in the approved data model, plus the placeholder every
generated route returns until it has been implemented. Every model is an ApiModel,
so its JSON uses camelCase names (app/api_model.py).
"""

from datetime import datetime

from app.api_model import ApiModel


class StubResponse(ApiModel):
    """What a generated route returns until someone implements it.

    A stub that returns a typed body rather than raising keeps the service
    startable and its OpenAPI document complete, so the frontend can be built
    against the agreed shape while the handlers are still being written.
    """

    endpoint: str
    status: str = "not_implemented"
    detail: str = "Scaffolded from the approved API spec; no behaviour yet."


class UserCreate(ApiModel):
    email: str
    role: str


class UserRead(ApiModel):
    id: str
    email: str
    role: str


class SignupRequest(ApiModel):
    """Body of POST /auth/signup: an email and a password meeting the stated requirements."""

    email: str
    password: str


class SignupResponse(ApiModel):
    """What POST /auth/signup returns: an opaque session token, never the password."""

    token: str


class LogoutResponse(ApiModel):
    """What POST /auth/logout returns: confirmation that the session was revoked (AC-006)."""

    message: str = "Signed out."


class TranslationRead(ApiModel):
    """A saved translation (US-004/US-006): what GET and POST /translations return.

    `translatedText` holds only the OpenAI wording translation (AC-014); grades, GPA and
    scores in `sourceText` must reappear in it unchanged (AC-015), never converted between
    grading systems.
    """

    id: str
    source_language: str
    target_language: str
    source_text: str
    translated_text: str
    created_at: datetime
