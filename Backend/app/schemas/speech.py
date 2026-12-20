from pydantic import BaseModel, Field
from app.schemas.chat import SupportedLanguage


class STTResponse(BaseModel):
    transcript: str
    language: SupportedLanguage


class TTSRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=4000)
    language: SupportedLanguage = "en-US"