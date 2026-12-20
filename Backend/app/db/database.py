from __future__ import annotations

import os
from urllib.parse import parse_qsl, urlencode, urlparse, urlunparse

from psycopg_pool import ConnectionPool

_pool: ConnectionPool | None = None
_pool_conninfo: str | None = None


def _normalize_database_url(raw_url: str) -> str:
    url = raw_url.strip()
    if url.startswith("postgres://"):
        url = "postgresql://" + url[len("postgres://") :]

    parsed = urlparse(url)
    query = dict(parse_qsl(parsed.query))
    if "sslmode" not in query:
        query["sslmode"] = "require"

    rebuilt = parsed._replace(query=urlencode(query))
    return urlunparse(rebuilt)


def get_database_url() -> str:
    db_url = os.getenv("DATABASE_URL", "").strip()
    if not db_url:
        raise RuntimeError("DATABASE_URL is missing in environment / .env")
    return _normalize_database_url(db_url)


def get_pool() -> ConnectionPool:
    global _pool, _pool_conninfo
    conninfo = get_database_url()

    if _pool is not None and _pool_conninfo != conninfo:
        _pool.close()
        _pool = None

    if _pool is None:
        _pool = ConnectionPool(
            conninfo=conninfo,
            min_size=1,
            max_size=10,
            open=True,
            kwargs={"autocommit": False},
        )
        _pool_conninfo = conninfo

    return _pool


def close_pool() -> None:
    global _pool, _pool_conninfo
    if _pool is not None:
        _pool.close()
        _pool = None
        _pool_conninfo = None


def init_db() -> None:
    """Create sessions and messages tables in Neon PostgreSQL if absent."""
    pool = get_pool()
    with pool.connection() as conn:
        with conn.transaction():
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS sessions (
                    id TEXT PRIMARY KEY,
                    title TEXT NOT NULL,
                    language TEXT NOT NULL DEFAULT 'en-US',
                    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
                );
                """
            )
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS messages (
                    id BIGSERIAL PRIMARY KEY,
                    session_id TEXT NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
                    role TEXT NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
                    content TEXT NOT NULL,
                    language TEXT NOT NULL DEFAULT 'en-US',
                    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
                );
                """
            )
            conn.execute(
                """
                CREATE INDEX IF NOT EXISTS idx_messages_session_id
                ON messages(session_id, id);
                """
            )