from datetime import datetime
from typing import Literal
from pydantic import BaseModel
from app.schemas.chat import SupportedLanguage


class MessageRecord(BaseModel):
    id: str
    session_id: str
    role: Literal["user", "assistant"]
    content: str
    language: SupportedLanguage
    created_at: datetime


class ConversationSummary(BaseModel):
    session_id: str
    title: str
    updated_at: datetime


class ConversationDetail(BaseModel):
    session_id: str
    messages: list[MessageRecord]