from fastapi import APIRouter, HTTPException, status
from app.schemas.conversation import ConversationDetail, ConversationSummary

router = APIRouter(prefix="/api/conversations", tags=["Conversations"])


def _get_repo():
    try:
        from app.db import repository
        return repository
    except ImportError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Database repository (app/db/repository.py) is not implemented yet.",
        ) from exc


@router.get("", response_model=list[ConversationSummary])
def list_conversations() -> list[ConversationSummary]:
    repo = _get_repo()
    return repo.list_sessions()


@router.get("/{session_id}", response_model=ConversationDetail)
def get_conversation(session_id: str) -> ConversationDetail:
    repo = _get_repo()
    messages = repo.get_session_messages(session_id)
    if messages is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Conversation '{session_id}' not found.",
        )
    return ConversationDetail(session_id=session_id, messages=messages)


@router.delete("/{session_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_conversation(session_id: str) -> None:
    repo = _get_repo()
    deleted = repo.delete_session(session_id)
    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Conversation '{session_id}' not found.",
        )