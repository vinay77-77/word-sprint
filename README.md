# Word Sprint

A fast-paced, Wordle-inspired word guessing game where players race against the clock to solve as many five-letter words as possible.

**Live Demo:** https://word-sprint-two.vercel.app  

## Screenshots
![alt text](home.png)
![alt text](game.png)
![alt text](leaderboard.png)

## Features

- **Timed Gameplay:** Solve as many five-letter words as possible within 5 minutes.
- **Word Feedback:** Get colour-coded feedback after every valid guess:
  - 🟩 Green – Correct letter in the correct position.
  - 🟨 Yellow – Correct letter in the wrong position.
  - ⬜ Gray – Letter not present in the target word.
- **Scoring System:** Earn 10 points for every correctly guessed word.
- **Keyboard Support:** Enter guesses using your physical keyboard or the on-screen keyboard.
- **Player Names:** Enter a username before starting a game.
- **Daily Leaderboard:** View the top 10 players based on their best score for the current day.
- **Persistent Scores:** Completed game scores are stored in PostgreSQL.

## Tech Stack

| Area | Technologies |
|---|---|
| Frontend | React, Vite |
| Styling | Tailwind CSS |
| Routing | React Router |
| Backend | Python, FastAPI |
| Database | PostgreSQL |
| ORM | SQLAlchemy |
| Deployment | Vercel, Render |

## Project Structure

```text
Word_Sprint/
│
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   ├── games.py
│   │   │   └── leaderboard.py
│   │   ├── core/
│   │   ├── data/
│   │   ├── db/
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── services/
│   │   ├── main.py
│   │   ├── words.py
│   │   └── import_words.py
│   ├── requirements.txt
│   └── Dockerfile
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   ├── feedback.js
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── Dockerfile
│
├── docker-compose.yml
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

Make sure you have the following installed:

- Python 3.10 or later
- Node.js and npm
- PostgreSQL

### 1. Clone the Repository

```bash
git clone https://github.com/vinay77-77/word-sprint.git
cd word-sprint
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Create and activate a virtual environment:

```bash
python -m venv venv
```

On Windows PowerShell:

```powershell
.\venv\Scripts\Activate.ps1
```

Install the dependencies:

```bash
pip install -r requirements.txt
```

### 3. Configure Environment Variables

Create a `.env` file in the project root:

```env
DATABASE_URL=postgresql://username:password@localhost:5432/word_sprint
FRONTEND_URL=http://localhost:5173
```

Replace the database credentials with your PostgreSQL configuration.

### 4. Start the Backend

From the `backend` directory, run:

```bash
uvicorn app.main:app --reload
```

The backend will be available at:

```text
http://127.0.0.1:8000
```

Interactive API documentation:

```text
http://127.0.0.1:8000/docs
```

### 5. Frontend Setup

Open a separate terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file inside the `frontend` directory:

```env
VITE_API_URL=http://127.0.0.1:8000
```

Start the development server:

```bash
npm run dev
```

Open the application at:

```text
http://localhost:5173  (I have actually removed this from code but you can easily add it.)
```

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Check backend status |
| POST | `/game/start` | Start a new game session |
| POST | `/game/guess` | Submit a five-letter guess |
| POST | `/game/finish` | Save the completed game score |
| GET | `/leaderboard` | Retrieve the daily leaderboard |

### Example Requests

**Start a game**

```json
POST /game/start

{
  "username": "Player"
}
```

**Submit a guess**

```json
POST /game/guess

{
  "session_id": "your-session-id",
  "guess": "crane"
}
```

**Finish a game**

```json
POST /game/finish

{
  "session_id": "your-session-id"
}
```

## Database

Word Sprint uses PostgreSQL with SQLAlchemy for database operations.

The application maintains two main tables:

- **players:** Stores player information, including unique usernames.
- **games:** Stores completed game scores and their associated players.

The leaderboard retrieves each player's highest score for the current day.

## Deployment

- **Frontend:** Deployed using Vercel.
- **Backend:** Deployed using Render.
- **Database:** PostgreSQL.

The frontend communicates with the backend through the configured API URL.

## Future Improvements

- Persistent game sessions across backend restarts.
- Improved player statistics and game history.
- Additional gameplay modes and challenges.
- Automated testing and continuous integration.

## Author

**Vinay S Nair**

[GitHub](https://github.com/vinay77-77)
