from pathlib import Path

DATA_DIR = Path(__file__).parent / "data"

ANSWER_WORDS = [
    word.strip().lower()
    for word in (DATA_DIR / "answer_words.txt").read_text().splitlines()
    if word.strip()
]

VALID_WORDS = {
    word.strip().lower()
    for word in (DATA_DIR / "valid_guesses.txt").read_text().splitlines()
    if word.strip()
}

VALID_WORDS.update(ANSWER_WORDS)