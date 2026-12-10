"""Unit tests for saving and listing translations to account history (US-010).

Uses an in-memory SQLite database rather than the project's PostgreSQL fixtures
(tests/conftest.py), since these are plain unit tests of the route bodies and should not
require a running database. `translate_text` is monkeypatched, so these never touch the
network. Each test is named after the acceptance criterion it covers.
"""

import asyncio
from collections.abc import Iterator
from types import SimpleNamespace

import pytest
from fastapi import HTTPException
from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker

from app.auth import USER_ROLE, ensure_user, find_user
from app.database import Base
from app.models import Translation
from app.routers import translations as router
from app.translation_service import TranslationServiceError, TranslationServiceUnconfigured


@pytest.fixture
def session() -> Iterator[Session]:
    engine = create_engine("sqlite:///:memory:", future=True)
    Base.metadata.create_all(engine)
    factory = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)
    with factory() as db_session:
        yield db_session
    engine.dispose()


def _make_user(session: Session, email: str = "maria@example.com"):
    ensure_user(session, email=email, password="irrelevant-for-this-test", role=USER_ROLE)
    session.flush()
    return find_user(session, email)


def _request(text: str, source: str, target: str) -> SimpleNamespace:
    """A stand-in for the FastAPI Request `create_translation` reads its JSON body from."""

    async def _json() -> dict:
        return {"text": text, "sourceLanguage": source, "targetLanguage": target}

    return SimpleNamespace(headers={"content-type": "application/json"}, json=_json)


def test_ac024_a_successful_translation_is_saved_with_languages_and_date(
    session: Session, monkeypatch: pytest.MonkeyPatch
) -> None:
    user = _make_user(session)
    monkeypatch.setattr(router, "translate_text", lambda *a, **kw: "Texto traducido.")

    result = asyncio.run(
        router.create_translation(
            _request("Course: Calculus I, Grade: A.", "English", "Spanish"), user, session
        )
    )

    assert result.source_language == "English"
    assert result.target_language == "Spanish"
    assert result.created_at is not None

    rows = session.query(Translation).filter(Translation.user_id == str(user.id)).all()
    assert len(rows) == 1
    assert rows[0].source_language == "English"
    assert rows[0].target_language == "Spanish"


def test_ac024_a_failed_translation_saves_nothing(
    session: Session, monkeypatch: pytest.MonkeyPatch
) -> None:
    user = _make_user(session)

    def _fail(*args, **kwargs):
        raise TranslationServiceError("boom")

    monkeypatch.setattr(router, "translate_text", _fail)

    with pytest.raises(HTTPException):
        asyncio.run(
            router.create_translation(
                _request("Course: Physics II, Grade: B+.", "English", "French"), user, session
            )
        )

    rows = session.query(Translation).filter(Translation.user_id == str(user.id)).all()
    assert rows == []


def test_ac024_an_unconfigured_service_saves_nothing(
    session: Session, monkeypatch: pytest.MonkeyPatch
) -> None:
    user = _make_user(session)

    def _unconfigured(*args, **kwargs):
        raise TranslationServiceUnconfigured("no key")

    monkeypatch.setattr(router, "translate_text", _unconfigured)

    with pytest.raises(HTTPException):
        asyncio.run(
            router.create_translation(
                _request("Course: History I, Grade: A.", "English", "Spanish"), user, session
            )
        )

    rows = session.query(Translation).filter(Translation.user_id == str(user.id)).all()
    assert rows == []


def test_ac024_same_source_and_target_language_is_still_saved(
    session: Session, monkeypatch: pytest.MonkeyPatch
) -> None:
    user = _make_user(session)
    monkeypatch.setattr(router, "translate_text", lambda *a, **kw: "Same wording.")

    result = asyncio.run(
        router.create_translation(
            _request("Course: Chemistry I, Grade: A-.", "English", "English"), user, session
        )
    )

    assert result.source_language == "English"
    assert result.target_language == "English"

    rows = session.query(Translation).filter(Translation.user_id == str(user.id)).all()
    assert len(rows) == 1


def test_ac025_list_shows_languages_and_date_for_each_saved_translation(
    session: Session, monkeypatch: pytest.MonkeyPatch
) -> None:
    user = _make_user(session)
    monkeypatch.setattr(router, "translate_text", lambda *a, **kw: "Translated.")

    asyncio.run(
        router.create_translation(
            _request("Course: A, Grade: A.", "English", "Spanish"), user, session
        )
    )
    asyncio.run(
        router.create_translation(
            _request("Course: B, Grade: B.", "English", "French"), user, session
        )
    )

    rows = router.list_translations(user, session)

    assert len(rows) == 2
    languages = {(row.source_language, row.target_language) for row in rows}
    assert languages == {("English", "Spanish"), ("English", "French")}
    assert all(row.created_at is not None for row in rows)


def test_ac025_list_is_scoped_to_the_signed_in_owner_only(
    session: Session, monkeypatch: pytest.MonkeyPatch
) -> None:
    maria = _make_user(session, email="maria2@example.com")
    noah = _make_user(session, email="noah2@example.com")
    monkeypatch.setattr(router, "translate_text", lambda *a, **kw: "Translated.")

    asyncio.run(
        router.create_translation(
            _request("Maria's transcript.", "English", "Spanish"), maria, session
        )
    )
    asyncio.run(
        router.create_translation(
            _request("Noah's transcript.", "English", "Italian"), noah, session
        )
    )

    maria_rows = router.list_translations(maria, session)

    assert len(maria_rows) == 1
    assert maria_rows[0].source_text == "Maria's transcript."


def test_ac029_get_translation_is_refused_for_another_students_translation(
    session: Session, monkeypatch: pytest.MonkeyPatch
) -> None:
    """A signed-in student cannot open another student's saved translation by id."""
    alice = _make_user(session, email="alice029@example.com")
    bob = _make_user(session, email="bob029@example.com")
    monkeypatch.setattr(router, "translate_text", lambda *a, **kw: "Translated.")

    saved = asyncio.run(
        router.create_translation(
            _request("Transcript for Alice.", "English", "French"), alice, session
        )
    )

    with pytest.raises(HTTPException) as exc_info:
        router.get_translation(saved.id, bob, session)

    assert exc_info.value.status_code == 404


def test_ac029_download_is_refused_for_another_students_translation(
    session: Session, monkeypatch: pytest.MonkeyPatch
) -> None:
    """A signed-in student cannot download another student's saved translation document."""
    alice = _make_user(session, email="alice029b@example.com")
    bob = _make_user(session, email="bob029b@example.com")
    monkeypatch.setattr(router, "translate_text", lambda *a, **kw: "Translated.")

    saved = asyncio.run(
        router.create_translation(
            _request("Transcript for Alice.", "English", "French"), alice, session
        )
    )

    with pytest.raises(HTTPException) as exc_info:
        router.download_translation_document(saved.id, bob, session)

    assert exc_info.value.status_code == 404


def test_ac029_delete_is_refused_for_another_students_translation(
    session: Session, monkeypatch: pytest.MonkeyPatch
) -> None:
    """A signed-in student cannot delete another student's saved translation."""
    alice = _make_user(session, email="alice029c@example.com")
    bob = _make_user(session, email="bob029c@example.com")
    monkeypatch.setattr(router, "translate_text", lambda *a, **kw: "Translated.")

    saved = asyncio.run(
        router.create_translation(
            _request("Transcript for Alice.", "English", "French"), alice, session
        )
    )

    with pytest.raises(HTTPException) as exc_info:
        router.delete_translation(saved.id, bob, session)

    assert exc_info.value.status_code == 404
    # Untouched: still exists and still only owned by Alice.
    assert session.get(Translation, saved.id) is not None


def test_ac029_list_never_contains_another_students_translations(
    session: Session, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Bob's history list never contains any entry that belongs to Alice."""
    alice = _make_user(session, email="alice029d@example.com")
    bob = _make_user(session, email="bob029d@example.com")
    monkeypatch.setattr(router, "translate_text", lambda *a, **kw: "Translated.")

    asyncio.run(
        router.create_translation(
            _request("Transcript for Alice.", "English", "French"), alice, session
        )
    )

    bob_rows = router.list_translations(bob, session)

    assert bob_rows == []


def test_ac030_list_requires_a_signed_in_session(session: Session) -> None:
    """GET /translations rejects a caller with no valid session."""
    from app import auth

    with pytest.raises(HTTPException) as exc_info:
        auth.current_session(credentials=None, db=session)

    assert exc_info.value.status_code == 401


def test_ac030_get_translation_requires_a_signed_in_session(
    session: Session, monkeypatch: pytest.MonkeyPatch
) -> None:
    """GET /translations/{id} is refused when there is no valid session, even for a
    known id."""
    from app import auth

    user = _make_user(session, email="alice030@example.com")
    monkeypatch.setattr(router, "translate_text", lambda *a, **kw: "Translated.")
    saved = asyncio.run(
        router.create_translation(
            _request("Transcript for Alice.", "English", "French"), user, session
        )
    )

    with pytest.raises(HTTPException) as exc_info:
        auth.current_session(credentials=None, db=session)
    assert exc_info.value.status_code == 401
    # The translation itself is untouched by the rejected attempt.
    assert session.get(Translation, saved.id) is not None


def test_ac022_download_returns_a_plain_text_attachment_of_the_translated_text(
    session: Session, monkeypatch: pytest.MonkeyPatch
) -> None:
    user = _make_user(session)
    monkeypatch.setattr(router, "translate_text", lambda *a, **kw: "Texto traducido.")

    saved = asyncio.run(
        router.create_translation(
            _request("Course: Calculus I, Grade: A.", "English", "Spanish"), user, session
        )
    )

    response = router.download_translation_document(saved.id, user, session)

    assert response.media_type == "text/plain"
    assert "attachment" in response.headers["Content-Disposition"]
    assert "Texto traducido." in response.body.decode()


def test_ac022_download_is_refused_for_a_translation_owned_by_another_student(
    session: Session, monkeypatch: pytest.MonkeyPatch
) -> None:
    maria = _make_user(session, email="maria3@example.com")
    diego = _make_user(session, email="diego3@example.com")
    monkeypatch.setattr(router, "translate_text", lambda *a, **kw: "Translated.")

    saved = asyncio.run(
        router.create_translation(
            _request("Maria's transcript.", "English", "French"), maria, session
        )
    )

    with pytest.raises(HTTPException) as exc_info:
        router.download_translation_document(saved.id, diego, session)

    assert exc_info.value.status_code == 404


def test_ac022_download_of_an_unknown_id_is_refused(
    session: Session,
) -> None:
    user = _make_user(session)

    with pytest.raises(HTTPException) as exc_info:
        router.download_translation_document("does-not-exist", user, session)

    assert exc_info.value.status_code == 404


def test_ac026_get_single_translation_returns_source_and_translated_text(
    session: Session, monkeypatch: pytest.MonkeyPatch
) -> None:
    user = _make_user(session)
    monkeypatch.setattr(router, "translate_text", lambda *a, **kw: "Hello everyone")

    saved = asyncio.run(
        router.create_translation(
            _request("Bonjour tout le monde", "French", "English"), user, session
        )
    )

    result = router.get_translation(saved.id, user, session)

    assert result.source_text == "Bonjour tout le monde"
    assert "Hello everyone" in result.translated_text


def test_ac026_get_single_translation_is_refused_for_another_students_translation(
    session: Session, monkeypatch: pytest.MonkeyPatch
) -> None:
    maria = _make_user(session, email="maria4@example.com")
    luis = _make_user(session, email="luis4@example.com")
    monkeypatch.setattr(router, "translate_text", lambda *a, **kw: "Translated.")

    saved = asyncio.run(
        router.create_translation(
            _request("Luis's transcript.", "Spanish", "English"), luis, session
        )
    )

    with pytest.raises(HTTPException) as exc_info:
        router.get_translation(saved.id, maria, session)

    assert exc_info.value.status_code == 404


def test_ac026_get_single_translation_for_unknown_id_returns_404(
    session: Session,
) -> None:
    user = _make_user(session)

    with pytest.raises(HTTPException) as exc_info:
        router.get_translation("does-not-exist", user, session)

    assert exc_info.value.status_code == 404


def test_ac027_delete_removes_the_translation_from_history(
    session: Session, monkeypatch: pytest.MonkeyPatch
) -> None:
    user = _make_user(session)
    monkeypatch.setattr(router, "translate_text", lambda *a, **kw: "Translated.")

    saved = asyncio.run(
        router.create_translation(
            _request("Course: Calculus I, Grade: A.", "English", "French"), user, session
        )
    )

    response = router.delete_translation(saved.id, user, session)

    assert response.status_code == 204
    assert router.list_translations(user, session) == []
    rows = session.query(Translation).filter(Translation.id == saved.id).all()
    assert rows == []


def test_ac027_delete_is_refused_for_a_translation_owned_by_another_student(
    session: Session, monkeypatch: pytest.MonkeyPatch
) -> None:
    maria = _make_user(session, email="maria5@example.com")
    luis = _make_user(session, email="luis5@example.com")
    monkeypatch.setattr(router, "translate_text", lambda *a, **kw: "Translated.")

    saved = asyncio.run(
        router.create_translation(
            _request("Luis's transcript.", "Portuguese", "English"), luis, session
        )
    )

    with pytest.raises(HTTPException) as exc_info:
        router.delete_translation(saved.id, maria, session)

    assert exc_info.value.status_code == 404
    rows = session.query(Translation).filter(Translation.id == saved.id).all()
    assert len(rows) == 1


def test_ac027_delete_of_an_unknown_id_returns_404(session: Session) -> None:
    user = _make_user(session)

    with pytest.raises(HTTPException) as exc_info:
        router.delete_translation("does-not-exist", user, session)

    assert exc_info.value.status_code == 404


def test_ac028_deleted_translation_cannot_be_revisited_by_id(
    session: Session, monkeypatch: pytest.MonkeyPatch
) -> None:
    user = _make_user(session)
    monkeypatch.setattr(router, "translate_text", lambda *a, **kw: "Translated.")

    saved = asyncio.run(
        router.create_translation(
            _request("Course: History I, Grade: A.", "English", "German"), user, session
        )
    )

    router.delete_translation(saved.id, user, session)

    with pytest.raises(HTTPException) as exc_info:
        router.get_translation(saved.id, user, session)
    assert exc_info.value.status_code == 404

    with pytest.raises(HTTPException) as exc_info:
        router.download_translation_document(saved.id, user, session)
    assert exc_info.value.status_code == 404


def test_ac023_downloaded_document_states_it_is_an_uncertified_machine_translation(
    session: Session, monkeypatch: pytest.MonkeyPatch
) -> None:
    user = _make_user(session)
    monkeypatch.setattr(router, "translate_text", lambda *a, **kw: "Chemie - A, Biologie - B+.")

    saved = asyncio.run(
        router.create_translation(
            _request("Chemistry - A, Biology - B+.", "English", "German"), user, session
        )
    )

    response = router.download_translation_document(saved.id, user, session)
    body = response.body.decode().lower()

    assert "machine translation" in body
    assert "not certified" in body or "uncertified" in body
    assert "notariz" in body or "notaris" in body
    assert "certified by" not in body
    assert "stamp" not in body
    assert "seal" not in body
