from pathlib import Path
from sqlalchemy import text
from app.db.database import engine

DATA_DIR = Path(__file__).parent / "data"

ANSWER_FILE = DATA_DIR / "answer_words.txt"
GUESS_FILE = DATA_DIR / "valid_guesses.txt"


def load_words(file_path):
    with open(file_path, "r", encoding="utf-8") as file:
        words = {
            line.strip().lower()
            for line in file
            if line.strip()
        }

    # Keep only valid five-letter English words
    return {
        word for word in words
        if len(word) == 5 and word.isalpha()
    }


def import_words():
    answers = load_words(ANSWER_FILE)
    guesses = load_words(GUESS_FILE)

    # Answers must also be valid guesses
    all_words = {}

    for word in guesses:
        all_words[word] = False

    for word in answers:
        all_words[word] = True

    data = [
        {"word": word, "is_answer": is_answer}
        for word, is_answer in all_words.items()
    ]

    query = text("""
        INSERT INTO words (word, is_answer)
        VALUES (:word, :is_answer)
        ON CONFLICT (word)
        DO UPDATE SET
            is_answer = words.is_answer OR EXCLUDED.is_answer
    """)

    with engine.begin() as connection:
        connection.execute(query, data)

    print(f"Answer words: {len(answers)}")
    print(f"Valid guesses: {len(guesses)}")
    print(f"Total unique words imported: {len(data)}")


if __name__ == "__main__":
    import_words()