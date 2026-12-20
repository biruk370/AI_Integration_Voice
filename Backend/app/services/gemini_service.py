from __future__ import annotations

import asyncio
import os
from typing import Any

from google import genai
from google.genai import types

DEFAULT_MODEL = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")


def _build_system_instruction(language: str) -> str:
    if language.startswith("am"):
        return (
            "You are a helpful AI voice assistant. Always reply clearly and naturally "
            "in Amharic (አማርኛ). Keep answers concise enough for voice playback."
        )
    return (
        "You are a helpful AI voice assistant. Always reply clearly and naturally "
        "in English. Keep answers concise enough for voice playback."
    )


def _format_history(history: list[dict[str, Any]] | None) -> list[types.Content]:
    if not history:
        return []

    contents: list[types.Content] = []
    for item in history[-12:]:
        role = item.get("role", "user")
        gemini_role = "model" if role in ("assistant", "model") else "user"
        text = (item.get("content") or item.get("text") or "").strip()
        if not text:
            continue
        contents.append(
            types.Content(
                role=gemini_role,
                parts=[types.Part.from_text(text=text)],
            )
        )
    return contents


def _generate_sync(
    message: str,
    language: str,
    history: list[dict[str, Any]] | None = None,
) -> str:
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key:
        raise RuntimeError("GEMINI_API_KEY is missing in environment / .env")

    client = genai.Client(api_key=api_key)
    contents = _format_history(history)
    contents.append(
        types.Content(
            role="user",
            parts=[types.Part.from_text(text=message)],
        )
    )

    response = client.models.generate_content(
        model=DEFAULT_MODEL,
        contents=contents,
        config=types.GenerateContentConfig(
            system_instruction=_build_system_instruction(language),
            temperature=0.6,
        ),
    )

    reply = (response.text or "").strip()
    if not reply:
        raise RuntimeError("Gemini returned an empty response")
    return reply


async def generate_reply(
    message: str,
    language: str = "en-US",
    history: list[dict[str, Any]] | None = None,
) -> str:
    """Generate a bilingual (EN/AM) assistant reply using Google Gemini."""
    cleaned = message.strip()
    if not cleaned:
        raise ValueError("Message cannot be empty")
    return await asyncio.to_thread(_generate_sync, cleaned, language, history)