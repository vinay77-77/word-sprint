
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import os

from app.db.base import Base
from app.db.database import engine
import app.models

from sqlalchemy import text

from app.api.games import router as games_router
from app.api.leaderboard import router as leaderboard_router


app = FastAPI(title="Word Sprint API")


# Register routers
app.include_router(games_router)
app.include_router(leaderboard_router)


# Database connection
@app.on_event("startup")
def startup():
    Base.metadata.create_all(bind=engine)

    with engine.connect() as connection:
        connection.execute(text("SELECT 1"))

    print("Connected to PostgreSQL!")


# CORS configuration
FRONTEND_URL = os.getenv(
    "FRONTEND_URL",
    "http://localhost:5173"
    "https://word-sprint-two.vercel.app"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[FRONTEND_URL],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Root endpoint
@app.get("/")
def root():
    return {
        "message": "Word Sprint API Running"
    }
