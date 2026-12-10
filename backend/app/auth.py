"""Sign-in: an email and a password in, a bearer token out.

Part of the scaffold's test kit, so the seed script, the signed-in test client and the
smoke check have a real login from the first commit. The frontend and the API are on
different origins once deployed, so the token travels in the response body and comes back
as `Authorization: Bearer <token>`, never as a cookie.

JWT_SECRET_KEY signs the tokens. Without it (local runs, tests) a random key is made per
process, so tokens stop working on restart: fine anywhere except a deployed app, where the
platform always sets it.
"""

import hashlib
import os
import secrets
from datetime import UTC, datetime, timedelta
from typing import Annotated, Any
from uuid import uuid4

import bcrypt
import jwt
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api_model import ApiModel
from app.database import get_db
from app.errors import INVALID_CREDENTIALS, SESSION_INVALID
from app.models import Session as UserSession
from app.models import User

ADMIN_ROLE = "admin"
USER_ROLE = "user"
TOKEN_LIFETIME = timedelta(hours=12)

# Idle-expiry (AC-007, NFR-002): minutes of inactivity after which a session must log in
# again. Read at request time (not cached at import) so a test environment can set it
# before the app starts. 30 minutes when unset.
_DEFAULT_IDLE_TIMEOUT_MINUTES = 30.0

_ALGORITHM = "HS256"
_SECRET = os.getenv("JWT_SECRET_KEY") or secrets.token_urlsafe(32)
_bearer = HTTPBearer(auto_error=False)
# The users table may come from the approved data model, so its key is read, not assumed:
# an integer key is made by the database, a text key here.
_KEY_COLUMN = User.__mapper__.primary_key[0]
_KEY = User.__mapper__.get_property_by_column(_KEY_COLUMN).key

router = APIRouter(prefix="/auth", tags=["Auth"])


class LoginRequest(ApiModel):
    email: str
    password: str


class LoginResponse(ApiModel):
    # "token", not "access_token": one word reads the same in camelCase, and it is a name
    # the platform's smoke check looks for.
    token: str


class CurrentUser(ApiModel):
    id: str
    email: str
    role: str


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()


def verify_password(password: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(password.encode(), hashed.encode())
    except ValueError:  # not a bcrypt hash
        return False


def find_user(session: Session, email: str) -> User | None:
    return session.scalars(select(User).where(User.email == email)).first()


def ensure_user(session: Session, *, email: str, password: str, role: str) -> bool:
    """Create the user unless one with this email exists. True when it was created."""
    if find_user(session, email) is not None:
        return False
    values: dict[str, Any] = {
        "email": email,
        "password_hash": hash_password(password),
        "role": role,
    }
    if _KEY_COLUMN.type.python_type is str:
        values[_KEY] = str(uuid4())
    session.add(User(**values))
    session.flush()
    return True


def issue_token(user: User) -> str:
    now = datetime.now(UTC)
    claims = {
        "sub": str(getattr(user, _KEY)),
        "role": user.role,
        "iat": now,
        "exp": now + TOKEN_LIFETIME,
    }
    return jwt.encode(claims, _SECRET, algorithm=_ALGORITHM)


def create_session(db: Session, user: User, token: str) -> UserSession:
    """Persists a server-side session for a successful login (AC-004).

    The token itself is never stored, only a hash of it (the same way a password is
    stored only as a hash): this is a record that a session was created, not a lookup
    table the login flow depends on, since the token stays self-contained (verified by
    `current_user` through its signature and expiry, not through this table).
    """
    now = datetime.now(UTC)
    record = UserSession(
        id=str(uuid4()),
        user_id=str(getattr(user, _KEY)),
        token_hash=hashlib.sha256(token.encode()).hexdigest(),
        created_at=now,
        expires_at=now + TOKEN_LIFETIME,
        last_seen_at=now,
    )
    db.add(record)
    db.flush()
    return record


def idle_timeout() -> timedelta:
    """How long a session may sit idle before it expires (AC-007, NFR-002)."""
    raw = os.getenv("SESSION_IDLE_TIMEOUT_MINUTES")
    try:
        minutes = float(raw) if raw else _DEFAULT_IDLE_TIMEOUT_MINUTES
    except ValueError:
        minutes = _DEFAULT_IDLE_TIMEOUT_MINUTES
    return timedelta(minutes=minutes)


def _aware(value: datetime) -> datetime:
    """SQLite loses the timezone on a DateTime(timezone=True) column; PostgreSQL does not."""
    return value if value.tzinfo is not None else value.replace(tzinfo=UTC)


def _refused() -> HTTPException:
    return HTTPException(
        status.HTTP_401_UNAUTHORIZED,
        "Sign in first.",
        headers={"WWW-Authenticate": "Bearer"},
    )


def _session_invalid() -> HTTPException:
    """The token decodes fine but the session behind it was revoked or went idle too long
    (AC-006, AC-007): distinct from `_refused`, which is "there was no token at all"."""
    return HTTPException(
        SESSION_INVALID.status_code,
        SESSION_INVALID.message,
        headers={"WWW-Authenticate": "Bearer"},
    )


def find_session_by_token(db: Session, token: str) -> UserSession | None:
    token_hash = hashlib.sha256(token.encode()).hexdigest()
    return db.scalars(select(UserSession).where(UserSession.token_hash == token_hash)).first()


def current_session(
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(_bearer)],
    db: Annotated[Session, Depends(get_db)],
) -> UserSession:
    """The server-side session behind the bearer token.

    Revives it in sliding-window fashion: a valid, unrevoked session's `last_seen_at`
    moves forward on every call, so the student stays signed in while active and is
    signed out only after a real idle gap (AC-007). Add `Depends(current_session)` to a
    route that needs the session record itself (POST /auth/logout); `current_user` below
    covers everything that only needs the signed-in user.
    """
    if credentials is None:
        raise _refused()
    try:
        jwt.decode(credentials.credentials, _SECRET, algorithms=[_ALGORITHM])
    except jwt.PyJWTError:
        raise _refused() from None
    record = find_session_by_token(db, credentials.credentials)
    if record is None or record.revoked_at is not None:
        raise _session_invalid()
    now = datetime.now(UTC)
    if now - _aware(record.last_seen_at) > idle_timeout():
        raise _session_invalid()
    record.last_seen_at = now
    db.add(record)
    db.commit()
    return record


def current_user(
    record: Annotated[UserSession, Depends(current_session)],
    db: Annotated[Session, Depends(get_db)],
) -> User:
    """The signed-in user. Add `Depends(current_user)` to any route that needs one."""
    user = db.get(User, _KEY_COLUMN.type.python_type(record.user_id))
    if user is None:
        raise _refused()
    return user


@router.post(
    "/login",
    responses={
        INVALID_CREDENTIALS.status_code: {"description": INVALID_CREDENTIALS.message},
    },
)
def login(body: LoginRequest, session: Annotated[Session, Depends(get_db)]) -> LoginResponse:
    # AC-005 / NFR-003: the same generic message whether the email is unregistered or the
    # password is wrong, so neither is told apart from the response.
    user = find_user(session, body.email.strip())
    if user is None or not verify_password(body.password, user.password_hash or ""):
        raise HTTPException(INVALID_CREDENTIALS.status_code, INVALID_CREDENTIALS.message)
    token = issue_token(user)
    create_session(session, user, token)
    session.commit()
    return LoginResponse(token=token)


@router.get("/me")
def me(user: Annotated[User, Depends(current_user)]) -> CurrentUser:
    return CurrentUser(id=str(getattr(user, _KEY)), email=user.email, role=user.role)
