
from datetime import datetime, timedelta, timezone
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.player import Player
from app.models.game import Game

router = APIRouter()

GAME_DURATION = 180
POINTS_PER_WORD = 10

# Active game sessions, stored in backend memory
active_games = {}


class StartGameRequest(BaseModel):
    username: str


class GuessRequest(BaseModel):
    session_id: str
    guess: str


class FinishGameRequest(BaseModel):
    session_id: str


def get_random_answer(db: Session):
    target = db.execute(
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

    return target


def get_time_left(game):
    remaining = (
        game["ends_at"] - datetime.now(timezone.utc)
    ).total_seconds()

    return max(0, int(remaining))


@router.post("/game/start")
def start_game(
    request: StartGameRequest,
    db: Session = Depends(get_db)
):
    username = request.username.strip()

    if not username:
        raise HTTPException(
            status_code=400,
            detail="Username cannot be empty"
        )

    session_id = str(uuid4())
    now = datetime.now(timezone.utc)

    active_games[session_id] = {
        "username": username,
        "score": 0,
        "target": get_random_answer(db),
        "attempts": 0,
        "started_at": now,
        "ends_at": now + timedelta(seconds=GAME_DURATION),
        "finished": False,
        "saved": False,
        "game_id": None
    }

    return {
        "session_id": session_id,
        "score": 0,
        "time_left": GAME_DURATION
    }


@router.post("/game/guess")
def submit_guess(
    request: GuessRequest,
    db: Session = Depends(get_db)
):
    game = active_games.get(request.session_id)

    if game is None:
        raise HTTPException(
            status_code=404,
            detail="Game session not found"
        )

    if game["finished"] or get_time_left(game) <= 0:
        game["finished"] = True
        raise HTTPException(
            status_code=410,
            detail="Game has ended"
        )

    guess = request.guess.strip().lower()

    if len(guess) != 5 or not guess.isalpha():
        raise HTTPException(
            status_code=400,
            detail="Guess must be a 5-letter word"
        )

    valid = db.execute(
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

    target = game["target"]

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

    correct = guess == target

    if correct:
        game["score"] += POINTS_PER_WORD
        game["attempts"] = 0
        game["target"] = get_random_answer(db)
    else:
        game["attempts"] += 1

    game_over = not correct and game["attempts"] >= 6

    if game_over:
        game["finished"] = True

    return {
        "valid": True,
        "feedback": result,
        "correct": correct,
        "score": game["score"],
        "attempts": game["attempts"],
        "game_over": game_over,
        "time_left": get_time_left(game)
    }


@router.post("/game/finish")
def finish_game(
    request: FinishGameRequest,
    db: Session = Depends(get_db)
):
    game = active_games.get(request.session_id)

    if game is None:
        raise HTTPException(
            status_code=404,
            detail="Game session not found"
        )

    if game["saved"]:
        return {
            "message": "Game already saved",
            "score": game["score"],
            "game_id": game["game_id"]
        }

    game["finished"] = True

    player = (
        db.query(Player)
        .filter(Player.username == game["username"])
        .first()
    )

    if player is None:
        player = Player(username=game["username"])
        db.add(player)
        db.commit()
        db.refresh(player)

    new_game = Game(
        player_id=player.id,
        score=game["score"]
    )

    db.add(new_game)
    db.commit()
    db.refresh(new_game)

    game["saved"] = True
    game["game_id"] = new_game.id

    return {
        "message": "Game saved successfully!",
        "score": game["score"],
        "game_id": new_game.id
    }
