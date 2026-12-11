
import GameBoard from "../components/GameBoard";
import Keyboard from "../components/Keyboard";
import { Link } from "react-router-dom";
import { useState, useEffect } from "react";

function createEmptyBoard() {
    return Array(10)
        .fill(null)
        .map(() => Array(5).fill(""));
}

function createEmptyColors() {
    return Array(10)
        .fill(null)
        .map(() => Array(5).fill(""));
}

export default function Game() {
    const GAME_TIME = 300;
    const API_URL = import.meta.env.VITE_API_URL;

    const [board, setBoard] = useState(createEmptyBoard());
    const [colors, setColors] = useState(createEmptyColors());
    const [currentColumn, setCurrentColumn] = useState(0);
    const [currentRow, setCurrentRow] = useState(0);
    const [score, setScore] = useState(0);
    const [timeLeft, setTimeLeft] = useState(GAME_TIME);
    const [gameOver, setGameOver] = useState(false);
    const [error, setError] = useState("");
    const [sessionId, setSessionId] = useState("");
    const [keyboardColors, setKeyboardColors] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);

    const username = localStorage.getItem("username") || "Player";

    // Start a new game session
    async function startGame() {
        setSessionId("");
        setError("");

        try {
            const response = await fetch(`${API_URL}/game/start`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    username: username,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.detail || "Could not start game");
            }

            setSessionId(data.session_id);
            setScore(data.score);
            setTimeLeft(data.time_left);
        } catch (error) {
            console.error("Error starting game:", error);
            setError(error.message || "Could not connect to the server");
        }
    }

    // Submit the final score to the backend
    async function finishGame() {
        try {
            const response = await fetch(`${API_URL}/game/finish`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    session_id: sessionId,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.detail || "Failed to save game");
            }

            // Use the score returned by the backend
            setScore(data.score);
            console.log("Game saved:", data);
        } catch (error) {
            console.error("Error saving game:", error);
        }
    }

    // Start game when the component loads
    useEffect(() => {
        startGame();
    }, []);

    // Save game when it ends
    useEffect(() => {
        if (gameOver && sessionId) {
            finishGame();
        }
    }, [gameOver, sessionId]);

    // Handle physical keyboard input
    async function handleKeyDown(event) {
        if (gameOver || isSubmitting || !sessionId) {
            return;
        }

        const key = event.key.toUpperCase();

        // BACKSPACE
        if (key === "BACKSPACE") {
            if (currentColumn === 0) {
                return;
            }

            const newBoard = board.map((row) => [...row]);
            newBoard[currentRow][currentColumn - 1] = "";

            setBoard(newBoard);
            setCurrentColumn(currentColumn - 1);
            return;
        }

        // ENTER
        if (key === "ENTER") {
            setError("");

            if (currentColumn < 5) {
                setError("Word must be 5 letters long!");
                return;
            }

            const guess = board[currentRow].join("");

            setIsSubmitting(true);

            try {
                const response = await fetch(`${API_URL}/game/guess`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        session_id: sessionId,
                        guess: guess,
                    }),
                });

                const data = await response.json();

                // Backend says the game has already ended
                if (response.status === 410) {
                    setTimeLeft(0);
                    setGameOver(true);
                    return;
                }

                if (!response.ok) {
                    setError(data.detail || "Something went wrong");
                    return;
                }

                if (!data.valid) {
                    setError("Not in word list!");
                    return;
                }

                const feedback = data.feedback;

                // Update keyboard colors
                setKeyboardColors((previousColors) => {
                    const updatedColors = { ...previousColors };

                    const priority = {
                        gray: 1,
                        yellow: 2,
                        green: 3,
                    };

                    guess.split("").forEach((letter, index) => {
                        const newColor = feedback[index];
                        const oldColor = updatedColors[letter];

                        if (
                            !oldColor ||
                            priority[newColor] > priority[oldColor]
                        ) {
                            updatedColors[letter] = newColor;
                        }
                    });

                    return updatedColors;
                });

                // Update board colors
                const newColors = colors.map((row) => [...row]);
                newColors[currentRow] = feedback;
                setColors(newColors);

                // Update score from the backend
                setScore(data.score);

                // Update displayed time from the backend
                setTimeLeft(data.time_left);

                if (data.correct) {
                    // Backend has already selected the next word
                    resetBoard();
                } else if (data.game_over) {
                    //  Ten incorrect attempts
                    setGameOver(true);
                } else {
                    // Move to the next row
                    setCurrentRow((previousRow) => previousRow + 1);
                    setCurrentColumn(0);
                }
            } catch (error) {
                console.error("Error submitting guess:", error);
                setError("Could not connect to the server");
            } finally {
                setIsSubmitting(false);
            }

            return;
        }

        // NORMAL LETTERS
        if (!/^[A-Z]$/.test(key)) {
            return;
        }

        if (currentColumn >= 5) {
            return;
        }

        const newBoard = board.map((row) => [...row]);
        newBoard[currentRow][currentColumn] = key;

        setBoard(newBoard);
        setError("");
        setCurrentColumn(currentColumn + 1);
    }

    // Register keyboard listener
    useEffect(() => {
        window.addEventListener("keydown", handleKeyDown);

        return () => {
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [
        board,
        colors,
        currentColumn,
        currentRow,
        gameOver,
        sessionId,
        isSubmitting,
    ]);

    // Restart the game with a new backend session
    async function restartGame() {
        resetBoard();
        setScore(0);
        setTimeLeft(GAME_TIME);
        setGameOver(false);
        setError("");

        await startGame();
    }

    // Reset the board for the next word
    function resetBoard() {
        setBoard(createEmptyBoard());
        setColors(createEmptyColors());
        setKeyboardColors({});
        setCurrentRow(0);
        setCurrentColumn(0);
    }

    // Countdown timer (display only)
    useEffect(() => {
        if (gameOver || !sessionId) {
            return;
        }

        const timer = setInterval(() => {
            setTimeLeft((previousTime) => {
                if (previousTime <= 1) {
                    setGameOver(true);
                    return 0;
                }

                return previousTime - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [gameOver, sessionId]);

    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    const formattedTime = `${minutes}:${seconds.toString().padStart(2, "0")}`;
    const isLowTime = timeLeft <= 30 && !gameOver;

    // Loading screen
    if (!sessionId) {
        return (
            <main className="flex min-h-dvh items-center justify-center bg-paper px-4 text-ink">
                <div className="rounded-xl border-[1.5px] border-ink/80 bg-ivory px-6 py-4 text-center shadow-[0_3px_0_rgba(35,33,30,0.12)]">
                    <p className="font-mono text-sm font-bold uppercase tracking-[0.16em] text-ink">
                        {error || "Loading game..."}
                    </p>

                    {error && (
                        <button
                            onClick={startGame}
                            className="mt-4 rounded-lg bg-forest px-4 py-2 font-semibold text-ivory"
                        >
                            Try Again
                        </button>
                    )}
                </div>
            </main>
        );
    }

    return (
        <main className="min-h-dvh bg-paper px-2.5 py-2.5 text-ink sm:px-6 sm:py-5">
            <div className="mx-auto flex min-h-[calc(100dvh-1.25rem)] max-w-md flex-col items-center sm:min-h-[calc(100dvh-2.5rem)]">

                {/* Compact Header */}
                <header className="flex w-full items-center justify-between border-b border-line pb-2 sm:pb-3">
                    <Link
                        to="/"
                        className="rounded-md border border-ink/25 border-b-2 bg-ivory px-2.5 py-1.5 font-mono text-xs font-bold text-ink transition hover:bg-line/60 active:translate-y-[1px]"
                    >
                        ← Home
                    </Link>

                    <h1 className="font-display text-xl font-extrabold tracking-tight text-ink sm:text-2xl">
                        Word Sprint
                    </h1>

                    <span className="max-w-[90px] truncate font-mono text-xs font-medium text-muted sm:max-w-[120px]">
                        {username}
                    </span>
                </header>

                {/* Main Content */}
                <div className="flex w-full flex-1 flex-col items-center justify-center gap-3 py-2 sm:gap-4">

                    {/* Timer and Score */}
                    <section
                        aria-label="Game status"
                        className="grid w-full grid-cols-2 gap-2.5 sm:gap-3"
                    >
                        <div
                            className={`flex items-center justify-between rounded-lg border-[1.5px] px-3 py-2 shadow-[0_2px_0_rgba(35,33,30,0.1)] transition-colors sm:px-4 sm:py-2.5 ${
                                isLowTime
                                    ? "border-red-700 bg-red-50 text-red-800"
                                    : "border-ink/80 bg-ivory text-ink"
                            }`}
                        >
                            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-muted sm:text-xs">
                                Time
                            </span>

                            <span className="font-mono text-xl font-bold tabular-nums sm:text-2xl">
                                {formattedTime}
                            </span>
                        </div>

                        <div className="flex items-center justify-between rounded-lg border-[1.5px] border-ink/80 bg-ivory px-3 py-2 text-ink shadow-[0_2px_0_rgba(35,33,30,0.1)] sm:px-4 sm:py-2.5">
                            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-muted sm:text-xs">
                                Score
                            </span>

                            <span className="font-mono text-xl font-bold tabular-nums text-forest sm:text-2xl">
                                {score}
                            </span>
                        </div>
                    </section>

                    {/* Game Area or Game Over */}
                    {gameOver ? (
                        <section className="w-full overflow-hidden rounded-xl border-[1.5px] border-ink/80 bg-ivory shadow-[0_3px_0_rgba(35,33,30,0.12)]">
                            <div className="h-1.5 w-full bg-mustard" />

                            <div className="p-6 text-center sm:p-8">
                                <span className="inline-flex items-center gap-2 rounded-md border border-ink/20 bg-paper px-3 py-1 font-mono text-xs font-bold uppercase tracking-[0.16em] text-ink">
                                    <span className="h-2 w-2 rounded-full bg-mustard" />
                                    Round Complete
                                </span>

                                <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
                                    Game Over!
                                </h2>

                                <div className="mt-5 rounded-lg border border-ink/20 bg-paper px-4 py-4">
                                    <p className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-muted">
                                        Final Score
                                    </p>

                                    <p className="mt-1 font-mono text-5xl font-bold tabular-nums text-forest">
                                        {score}
                                    </p>
                                </div>

                                <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:gap-3">
                                    <button
                                        onClick={restartGame}
                                        className="flex-1 cursor-pointer rounded-lg border border-forest-edge border-b-4 bg-forest px-5 py-3 font-display text-base font-bold tracking-wide text-ivory shadow-[0_2px_0_rgba(35,33,30,0.12)] transition hover:bg-forest-hover active:translate-y-[2px] active:border-b-2"
                                    >
                                        Play Again
                                    </button>

                                    <Link
                                        to="/leaderboard"
                                        className="flex-1 rounded-lg border border-ink/25 border-b-2 bg-paper px-5 py-3 text-center text-sm font-semibold text-ink transition hover:bg-line/60 active:translate-y-[1px]"
                                    >
                                        Leaderboard
                                    </Link>
                                </div>
                            </div>
                        </section>
                    ) : (
                        <div className="flex w-full flex-col items-center gap-2 sm:gap-3">
                            <div className="flex h-5 items-center justify-center">
                                {error && (
                                    <p className="rounded-md border border-red-700/40 bg-red-50 px-3 py-0.5 font-mono text-xs font-bold text-red-700">
                                        {error}
                                    </p>
                                )}
                            </div>

                            <GameBoard board={board} colors={colors} />

                            <div className="mt-1 flex w-full justify-center sm:mt-2">
                                <Keyboard
                                    onKeyPress={(key) => handleKeyDown({ key })}
                                    keyboardColors={keyboardColors}
                                />
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </main>
    );
}
