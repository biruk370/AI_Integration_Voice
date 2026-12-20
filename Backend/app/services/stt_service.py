from __future__ import annotations

import asyncio
import os

from google import genai
from google.genai import types

DEFAULT_STT_MODEL = os.getenv(
    "GEMINI_STT_MODEL",
    os.getenv("GEMINI_MODEL", "gemini-2.5-flash"),
)
ALLOWED_AUDIO_MIME_PREFIX = "audio/"


def _validate_audio(audio_bytes: bytes, content_type: str) -> str:
    if not audio_bytes:
        raise ValueError("Audio payload cannot be empty")

    max_bytes = int(os.getenv("MAX_AUDIO_BYTES", str(10 * 1024 * 1024)))
    if len(audio_bytes) > max_bytes:
        raise ValueError("Audio file exceeds maximum allowed size")

    mime = (content_type or "audio/webm").split(";")[0].strip().lower()
    if not mime.startswith(ALLOWED_AUDIO_MIME_PREFIX):
        raise ValueError("Unsupported audio content type")
    return mime


def _transcribe_sync(
    audio_bytes: bytes,
    mime: str,
    language: str,
) -> str:
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key:
        raise RuntimeError("GEMINI_API_KEY is missing in environment / .env")

    lang_hint = "Amharic (አማርኛ)" if language.startswith("am") else "English"
    prompt = (
        f"Transcribe this audio accurately into {lang_hint}. "
        "Return ONLY the transcribed text with no extra commentary."
    )

    client = genai.Client(api_key=api_key)
    response = client.models.generate_content(
        model=DEFAULT_STT_MODEL,
        contents=[
            types.Part.from_bytes(data=audio_bytes, mime_type=mime),
            prompt,
        ],
    )
    transcript = (response.text or "").strip()
    if not transcript:
        raise RuntimeError("Speech-to-text returned empty transcript")
    return transcript


async def transcribe_audio(
    audio_bytes: bytes,
    content_type: str = "audio/webm",
    language: str = "en-US",
) -> str:
    """Convert audio bytes to text (EN/AM) using Gemini multimodal audio input."""
    mime = _validate_audio(audio_bytes, content_type)
    return await asyncio.to_thread(_transcribe_sync, audio_bytes, mime, language)