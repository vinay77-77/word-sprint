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
        <main className="min-h-screen bg-paper px-4 py-12 text-ink sm:px-6">
            <div className="mx-auto flex min-h-[calc(100vh-6rem)] max-w-md flex-col items-center justify-center">
                <div className="mb-8 flex flex-col items-center text-center">
                    <span className="mb-5 inline-flex items-center gap-2 rounded-md border border-ink/25 bg-ivory px-3 py-1 font-mono text-xs font-bold uppercase tracking-[0.16em] text-ink shadow-[0_2px_0_rgba(35,33,30,0.08)]">
                        <span className="h-2 w-2 rounded-full bg-mustard" />
                        5-Minute Word Arcade
                    </span>

                    <h1 className="font-display text-5xl font-extrabold tracking-tight text-ink sm:text-6xl">
                        Word Sprint
                    </h1>

                    <p className="mt-3 max-w-sm text-sm leading-6 text-muted sm:text-base">
                        Solve as many 5-letter words as possible in 5 minutes.
                    </p>
                </div>

                <div className="w-full overflow-hidden rounded-xl border-[1.5px] border-ink/80 bg-ivory shadow-[0_3px_0_rgba(35,33,30,0.12)]">
                    <div className="h-1.5 w-full bg-mustard" />

                    <div className="flex flex-col gap-4 p-6 sm:p-7">
                        <div className="text-left">
                            <label
                                htmlFor="username-input"
                                className="mb-1.5 block font-mono text-xs font-bold uppercase tracking-[0.14em] text-muted"
                            >
                                Player Name
                            </label>
                            <input
                                id="username-input"
                                type="text"
                                placeholder="Enter your username"
                                value={username}
                                maxLength={50}
                                onChange={(e) => setUsername(e.target.value)}
                                className="w-full rounded-lg border-[1.5px] border-ink/30 bg-paper px-4 py-3 text-base font-medium text-ink outline-none transition placeholder:text-muted/60 focus:border-ink focus:bg-white focus:ring-2 focus:ring-mustard/30"
                            />
                        </div>

                        <button
                            onClick={handleStartGame}
                            className="w-full cursor-pointer rounded-lg border border-forest-edge border-b-4 bg-forest px-6 py-3 font-display text-base font-bold tracking-wide text-ivory shadow-[0_2px_0_rgba(35,33,30,0.12)] transition hover:bg-forest-hover active:translate-y-[2px] active:border-b-2"
                        >
                            Start Game
                        </button>

                        <Link
                            to="/leaderboard"
                            className="w-full rounded-lg border border-ink/25 border-b-2 bg-paper px-6 py-3 text-center text-sm font-semibold text-ink transition hover:bg-line/60 active:translate-y-[1px]"
                        >
                            View Leaderboard
                        </Link>
                    </div>
                </div>
            </div>
        </main>
    );
}
