from fastapi import APIRouter, File, Form, HTTPException, UploadFile, status
from fastapi.responses import Response
from app.schemas.chat import SupportedLanguage
from app.schemas.speech import STTResponse, TTSRequest

router = APIRouter(prefix="/api", tags=["Speech"])


@router.post("/stt", response_model=STTResponse)
async def speech_to_text(
    audio: UploadFile = File(...),
    language: SupportedLanguage = Form("en-US"),
) -> STTResponse:
    audio_bytes = await audio.read()
    if not audio_bytes:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded audio file is empty.",
        )

    try:
        from app.services.stt_service import transcribe_audio
    except ImportError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Speech-to-Text service (app/services/stt_service.py) is not implemented yet.",
        ) from exc

    try:
        transcript = await transcribe_audio(
            audio_bytes=audio_bytes,
            content_type=audio.content_type or "audio/webm",
            language=language,
        )
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"Speech-to-Text service failed: {exc}",
        ) from exc

    return STTResponse(transcript=transcript, language=language)


@router.post("/tts")
async def text_to_speech(payload: TTSRequest) -> Response:
    try:
        from app.services.tts_service import synthesize_speech
    except ImportError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Text-to-Speech service (app/services/tts_service.py) is not implemented yet.",
        ) from exc

    try:
        audio_bytes, media_type = await synthesize_speech(
            text=payload.text,
            language=payload.language,
        )
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"Text-to-Speech service failed: {exc}",
        ) from exc

    return Response(content=audio_bytes, media_type=media_type)