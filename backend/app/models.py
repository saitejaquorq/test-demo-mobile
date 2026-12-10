"""SQLAlchemy models: one class per entity in the approved data model."""

from datetime import UTC, datetime

from sqlalchemy import DateTime, ForeignKey, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class User(Base):
    __tablename__ = "users"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, nullable=False)
    email: Mapped[str] = mapped_column(String(255), nullable=False, unique=True)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    role: Mapped[str] = mapped_column(String(50), nullable=False)


class Session(Base):
    """A server-side session created at login (US-002). The token itself is never

    stored: only a hash of it, the same way User stores a password only as a hash.
    """

    __tablename__ = "sessions"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, nullable=False)
    user_id: Mapped[str] = mapped_column(String(36), ForeignKey("users.id"), nullable=False)
    token_hash: Mapped[str] = mapped_column(String(64), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    # Sliding idle-expiry (AC-007): refreshed on every authenticated request, and checked
    # against SESSION_IDLE_TIMEOUT_MINUTES. Revoked sign-out (AC-006) sets revoked_at.
    last_seen_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    revoked_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)


class Translation(Base):
    """A student's saved machine translation of pasted transcript text (US-004/US-006).

    `source_text`/`translated_text` keep the OpenAI wording translation only: any grade,
    GPA or score in `source_text` reappears unchanged in `translated_text` (AC-015).
    Created only on a successful OpenAI call; a failed or unconfigured attempt saves
    nothing (AC-016, AC-017). Matches alembic/versions/0005_translations.py.
    """

    __tablename__ = "translations"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, nullable=False)
    user_id: Mapped[str] = mapped_column(String(36), ForeignKey("users.id"), nullable=False)
    source_language: Mapped[str] = mapped_column(String(100), nullable=False)
    target_language: Mapped[str] = mapped_column(String(100), nullable=False)
    source_text: Mapped[str] = mapped_column(Text(), nullable=False)
    translated_text: Mapped[str] = mapped_column(Text(), nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, default=lambda: datetime.now(UTC)
    )
