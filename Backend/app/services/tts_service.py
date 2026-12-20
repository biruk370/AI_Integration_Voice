from __future__ import annotations

import asyncio
from io import BytesIO

from gtts import gTTS


def _tts_lang_code(language: str) -> str:
    return "am" if language.startswith("am") else "en"


def _synthesize_sync(text: str, language: str) -> tuple[bytes, str]:
    lang = _tts_lang_code(language)
    buf = BytesIO()
    tts = gTTS(text=text, lang=lang)
    tts.write_to_fp(buf)
    audio_bytes = buf.getvalue()
    if not audio_bytes:
        raise RuntimeError("TTS generated empty audio")
    return audio_bytes, "audio/mpeg"


async def synthesize_speech(
    text: str,
    language: str = "en-US",
) -> tuple[bytes, str]:
    """Convert text to MP3 audio bytes and media type for EN or AM."""
    cleaned = text.strip()
    if not cleaned:
        raise ValueError("Text cannot be empty")
    return await asyncio.to_thread(_synthesize_sync, cleaned, language)