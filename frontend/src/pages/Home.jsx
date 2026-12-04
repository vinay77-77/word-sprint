import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

export default function Home() {
    const [username, setUsername] = useState("");
    const navigate = useNavigate();

    function handleStartGame() {
        if (username.trim() === "") {
            alert("Please enter a username.");
            return;
        }

        localStorage.setItem("username", username.trim());
        navigate("/game");
    }

    return (
        <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900 sm:px-6">
            <div className="flex min-h-[calc(100vh-4rem)] flex-col items-center justify-center gap-6 text-center">
                <div>
                    <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
                        Word Sprint
                    </h1>

                    <p className="mt-3 max-w-md text-sm leading-6 text-gray-600 sm:text-base">
                        Solve as many 5-letter words as possible in 3 minutes.
                    </p>
                </div>

                <div className="flex w-full max-w-xs flex-col items-center gap-4">
                    <input
                        type="text"
                        placeholder="Enter your username"
                        value={username}
                        maxLength={50}
                        onChange={(e) => setUsername(e.target.value)}
                        className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-center outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />

                    <button
                        onClick={handleStartGame}
                        className="w-full rounded-lg bg-blue-600 px-6 py-3 font-medium text-white transition hover:bg-blue-700 active:scale-[0.98]"
                    >
                        Start Game
                    </button>

                    <Link
                        to="/leaderboard"
                        className="w-full rounded-lg border border-gray-300 bg-white px-6 py-3 font-medium text-gray-700 transition hover:bg-gray-50 active:scale-[0.98]"
                    >
                        View Leaderboard
                    </Link>
                </div>
            </div>
        </main>
    );
}