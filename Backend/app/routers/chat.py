from datetime import datetime, timezone
from uuid import uuid4
from fastapi import APIRouter, HTTPException, status
from app.schemas.chat import ChatRequest, ChatResponse

router = APIRouter(prefix="/api", tags=["Chat"])


@router.post("/chat", response_model=ChatResponse)
async def chat(payload: ChatRequest) -> ChatResponse:
    session_id = payload.session_id or str(uuid4())

    # 1. Load conversation context from Developer 2's DB repository (if available)
    history: list[dict[str, str]] = []
    repo = None
    try:
        from app.db import repository as repo_module
        repo = repo_module
        history = repo.get_messages_for_context(session_id)
    except ImportError:
        repo = None
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Database error while loading history: {exc}",
        ) from exc

    # 2. Call Developer 2's real Gemini AI service (no fake fallback)
    try:
        from app.services.gemini_service import generate_reply
    except ImportError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Gemini service (app/services/gemini_service.py) is not implemented yet.",
        ) from exc

    try:
        reply_text = await generate_reply(
            message=payload.message,
            language=payload.language,
            history=history,
        )
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"Gemini service failed: {exc}",
        ) from exc

    now = datetime.now(timezone.utc)
    message_id = str(uuid4())

    # 3. Persist user + assistant messages via Developer 2's DB repository
    if repo is not None:
        try:
            repo.save_message(
                session_id=session_id,
                role="user",
                content=payload.message,
                language=payload.language,
            )
            saved = repo.save_message(
               session_id=session_id,
               role="assistant",
                 content=reply_text,
                    language=payload.language,
            )
            if isinstance(saved, dict) and saved.get("id"):
               message_id = str(saved["id"])
            elif saved:
                message_id = str(saved)
        except Exception as exc:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"Database error while saving messages: {exc}",
            ) from exc

    return ChatResponse(
        session_id=session_id,
        message_id=message_id,
        reply=reply_text,
        language=payload.language,
        created_at=now,
    )