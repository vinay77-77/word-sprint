from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import os
from app.db.base import Base
import app.models

from app.db.database import engine
from sqlalchemy import text

from app.api.games import router as games_router
from app.api.leaderboard import router as leaderboard_router

from uuid import uuid4

from fastapi import HTTPException

class GuessRequest(BaseModel):
    guess: str
app = FastAPI(title="Word Sprint API")
app.include_router(games_router)
app.include_router(leaderboard_router)

class RoundGuessRequest(BaseModel):
    round_id: str
    guess: str

active_rounds={}

@app.on_event("startup")
def startup():
    Base.metadata.create_all(bind=engine)
    with engine.connect() as connection:
        connection.execute(text("SELECT 1"))
    print("✅ Connected to PostgreSQL!")


FRONTEND_URL = os.getenv(
    "FRONTEND_URL",
    "http://localhost:5173"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[FRONTEND_URL],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def root():
    return {
        "message": "Word Sprint API Running"
    }

@app.get("/round")
def start_round():
    with engine.connect() as connection:
        target = connection.execute(
            text("""
                SELECT word
                FROM words
                WHERE is_answer = TRUE
                ORDER BY RANDOM()
                LIMIT 1
            """)
        ).scalar()

    if target is None:
        raise HTTPException(
            status_code=500,
            detail="No answer words available"
        )

    round_id = str(uuid4())
    active_rounds[round_id] = target

    return {"round_id": round_id}

@app.post("/validate")
def validate_guess(request: GuessRequest):
    guess = request.guess.strip().lower()

    if len(guess) != 5 or not guess.isalpha():
        return {"valid": False}

    with engine.connect() as connection:
        result = connection.execute(
            text("""
                SELECT EXISTS (
                    SELECT 1
                    FROM words
                    WHERE word = :guess
                )
            """),
            {"guess": guess}
        ).scalar()

    return {"valid": result}

@app.post("/feedback")
def get_word_feedback(request: RoundGuessRequest):
    guess = request.guess.strip().lower()
    target = active_rounds.get(request.round_id)

    if target is None:
        raise HTTPException(
            status_code=404,
            detail="Round not found"
        )

    if len(guess) != 5 or not guess.isalpha():
        raise HTTPException(
            status_code=400,
            detail="Guess must be a 5-letter word"
        )

    with engine.connect() as connection:
        valid = connection.execute(
            text("""
                SELECT EXISTS (
                    SELECT 1
                    FROM words
                    WHERE word = :guess
                )
            """),
            {"guess": guess}
        ).scalar()

    if not valid:
        return {"valid": False}

    result = ["gray"] * 5
    remaining = list(target)

    # First pass: greens
    for i in range(5):
        if guess[i] == target[i]:
            result[i] = "green"
            remaining[i] = None

    # Second pass: yellows
    for i in range(5):
        if result[i] == "green":
            continue

        if guess[i] in remaining:
            result[i] = "yellow"
            remaining[remaining.index(guess[i])] = None

    return {
        "valid": True,
        "feedback": result,
        "correct": guess == target
    }