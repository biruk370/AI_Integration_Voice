from app.db.repository import (
    delete_session,
    get_messages_for_context,
    get_session_messages,
    list_sessions,
    save_message,
)


def test_repository_crud_and_context():
    m1 = save_message("sess-1", "user", "Hello", "en-US")
    save_message("sess-1", "assistant", "Hi there!", "en-US")
    save_message("sess-2", "user", "ሰላም", "am-ET")

    assert m1["session_id"] == "sess-1"

    sessions = list_sessions()
    assert len(sessions) == 2

    msgs = get_session_messages("sess-1")
    assert [m["content"] for m in msgs] == ["Hello", "Hi there!"]

    ctx = get_messages_for_context("sess-1", limit=1)
    assert len(ctx) == 1
    assert ctx[0]["content"] == "Hi there!"

    assert delete_session("sess-1") is True
    assert get_session_messages("sess-1") == []
    assert delete_session("non-existent") is False