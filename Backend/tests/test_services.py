from io import BytesIO
import pytest

from app.services import gemini_service, stt_service, tts_service


@pytest.mark.asyncio
async def test_generate_reply_mocked(monkeypatch):
    monkeypatch.setattr(
        gemini_service,
        "_generate_sync",
        lambda msg, lang, history=None: f"[{lang}] echo: {msg}",
    )
    reply = await gemini_service.generate_reply("ሰላም", "am-ET", [])
    assert reply == "[am-ET] echo: ሰላም"


@pytest.mark.asyncio
async def test_transcribe_audio_validation_and_mock(monkeypatch):
    with pytest.raises(ValueError):
        await stt_service.transcribe_audio(b"", "audio/webm", "en-US")

    with pytest.raises(ValueError):
        await stt_service.transcribe_audio(b"abc", "text/plain", "en-US")

    monkeypatch.setattr(
        stt_service,
        "_transcribe_sync",
        lambda data, mime, lang: "Tell me about Ethiopia",
    )
    text = await stt_service.transcribe_audio(b"fake-audio", "audio/webm", "en-US")
    assert text == "Tell me about Ethiopia"


@pytest.mark.asyncio
async def test_synthesize_speech_mocked(monkeypatch):
    class FakeGTTS:
        def __init__(self, text, lang):
            self.text = text
            self.lang = lang

        def write_to_fp(self, fp: BytesIO):
            fp.write(b"ID3-fake-mp3")

    monkeypatch.setattr(tts_service, "gTTS", FakeGTTS)
    audio, mime = await tts_service.synthesize_speech("Hello", "en-US")
    assert mime == "audio/mpeg"
    assert audio.startswith(b"ID3")