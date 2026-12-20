from datetime import datetime
from typing import Literal
from pydantic import BaseModel, Field

SupportedLanguage = Literal["en-US", "am-ET"]


class ChatRequest(BaseModel):
    session_id: str | None = Field(default=None, min_length=1, max_length=128)
    message: str = Field(..., min_length=1, max_length=4000)
    language: SupportedLanguage = "en-US"


class ChatResponse(BaseModel):
    session_id: str
    message_id: str
    reply: str
    language: SupportedLanguage
    created_at: datetime