import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

function Leaderboard() {
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_URL}/leaderboard`)
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to fetch leaderboard");
        }

        return response.json();
      })
      .then((data) => {
        setPlayers(data);
      })
      .catch(() => {
        setError("Unable to load leaderboard.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-3xl">
        <div className="mb-6 text-center sm:mb-8">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-blue-600 sm:text-sm">
            Word Sprint
          </p>

          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Daily Leaderboard
          </h1>

          <p className="mt-3 text-sm text-slate-500 sm:text-base">
            The highest scores from today’s games.
          </p>
        </div>

        <div className="mb-5 flex justify-center">
          <Link
            to="/"
            className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
          >
            ← Home
          </Link>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {loading && (
            <p className="px-4 py-10 text-center text-sm text-slate-500 sm:px-6 sm:text-base">
              Loading leaderboard...
            </p>
          )}

          {error && (
            <p className="px-4 py-10 text-center text-sm text-red-500 sm:px-6 sm:text-base">
              {error}
            </p>
          )}

          {!loading && !error && players.length === 0 && (
            <p className="px-4 py-10 text-center text-sm text-slate-500 sm:px-6 sm:text-base">
              No scores have been recorded today.
            </p>
          )}

          {!loading && !error && players.length > 0 && (
            <div className="divide-y divide-slate-100">
              {players.map((player, index) => (
                <div
                  key={`${player.username}-${index}`}
                  className="flex items-center justify-between gap-3 px-4 py-4 transition hover:bg-slate-50 sm:px-6"
                >
                  <div className="flex min-w-0 items-center gap-3 sm:gap-4">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-sm font-bold text-slate-600 sm:h-9 sm:w-9">
                      {index + 1}
                    </span>

                    <span className="truncate text-sm font-medium text-slate-800 sm:text-base">
                      {player.username}
                    </span>
                  </div>

                  <span className="shrink-0 text-sm font-bold text-blue-600 sm:text-base">
                    {player.score}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

export default Leaderboard;