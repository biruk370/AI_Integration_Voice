from __future__ import annotations

from typing import Any
from uuid import uuid4

from psycopg.rows import dict_row

from app.db.database import get_pool, init_db


def _ensure_session(
    conn,
    session_id: str | None,
    language: str,
    title_seed: str,
) -> str:
    sid = session_id or str(uuid4())
    title = (title_seed.strip() or "New Chat")[:60]
    conn.execute(
        """
        INSERT INTO sessions (id, title, language)
        VALUES (%s, %s, %s)
        ON CONFLICT (id) DO UPDATE SET
            updated_at = NOW();
        """,
        (sid, title, language),
    )
    return sid


def save_message(
    session_id: str | None,
    role: str,
    content: str,
    language: str = "en-US",
) -> dict[str, Any]:
    """Persist a message and create/touch its parent session in Neon."""
    init_db()
    pool = get_pool()
    with pool.connection() as conn:
        conn.row_factory = dict_row
        with conn.transaction():
            sid = _ensure_session(conn, session_id, language, content)
            row = conn.execute(
                """
                INSERT INTO messages (session_id, role, content, language)
                VALUES (%s, %s, %s, %s)
                RETURNING id, session_id, role, content, language, created_at;
                """,
                (sid, role, content, language),
            ).fetchone()
        return dict(row) if row else {}


def get_messages_for_context(
    session_id: str,
    limit: int = 12,
) -> list[dict[str, Any]]:
    """Return recent messages for Gemini context in chronological order."""
    init_db()
    pool = get_pool()
    with pool.connection() as conn:
        conn.row_factory = dict_row
        rows = conn.execute(
            """
            SELECT role, content, language, created_at
            FROM messages
            WHERE session_id = %s
            ORDER BY id DESC
            LIMIT %s;
            """,
            (session_id, limit),
        ).fetchall()
        return [dict(r) for r in reversed(rows)]


def list_sessions(limit: int = 50) -> list[dict[str, Any]]:
    """List saved chat sessions ordered by most recent activity."""
    init_db()
    pool = get_pool()
    with pool.connection() as conn:
        conn.row_factory = dict_row
        rows = conn.execute(
            """
            SELECT
                s.id,
                s.title,
                s.language,
                s.created_at,
                s.updated_at,
                COUNT(m.id) AS message_count
            FROM sessions s
            LEFT JOIN messages m ON m.session_id = s.id
            GROUP BY s.id
            ORDER BY s.updated_at DESC
            LIMIT %s;
            """,
            (limit,),
        ).fetchall()
        return [dict(r) for r in rows]


def get_session_messages(session_id: str) -> list[dict[str, Any]]:
    """Return all messages for a session in chronological order."""
    init_db()
    pool = get_pool()
    with pool.connection() as conn:
        conn.row_factory = dict_row
        rows = conn.execute(
            """
            SELECT id, session_id, role, content, language, created_at
            FROM messages
            WHERE session_id = %s
            ORDER BY id ASC;
            """,
            (session_id,),
        ).fetchall()
        return [dict(r) for r in rows]


def delete_session(session_id: str) -> bool:
    """Delete a session and its messages. Returns True if removed."""
    init_db()
    pool = get_pool()
    with pool.connection() as conn:
        with conn.transaction():
            cursor = conn.execute(
                "DELETE FROM sessions WHERE id = %s;",
                (session_id,),
            )
        return cursor.rowcount > 0