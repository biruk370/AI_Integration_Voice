from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.routers import health, chat, speech, conversations


@asynccontextmanager
async def lifespan(_app: FastAPI):
    # Initialize SQLite tables if Developer 2's DB module exists
    try:
        from app.db.database import init_db
        init_db()
    except ImportError:
        pass
    yield


app = FastAPI(
    title=settings.app_name,
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=list(settings.cors_origins),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router)
app.include_router(chat.router)
app.include_router(speech.router)
app.include_router(conversations.router)