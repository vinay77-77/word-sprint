import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

function getRankBadgeStyle(index) {
  if (index === 0) {
    return "border-[#a67820] bg-mustard text-ink";
  }

  if (index === 1) {
    return "border-stone-400 bg-stone-200 text-ink";
  }

  if (index === 2) {
    return "border-[#b8865c] bg-[#e6cbb3] text-[#4a2e16]";
  }

  return "border-ink/20 bg-paper text-muted";
}

function getRowAccentStyle(index) {
  if (index === 0) {
    return "bg-mustard/10 hover:bg-mustard/15";
  }

  if (index === 1) {
    return "bg-stone-200/35 hover:bg-stone-200/50";
  }

  if (index === 2) {
    return "bg-[#e6cbb3]/20 hover:bg-[#e6cbb3]/30";
  }

  return "hover:bg-paper/80";
}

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
    <main className="min-h-screen bg-paper px-4 py-8 text-ink sm:px-6 sm:py-12">
      <div className="mx-auto max-w-2xl">
        <div className="mb-6 flex items-center justify-between border-b border-line pb-4 sm:mb-8">
          <Link
            to="/"
            className="rounded-md border border-ink/25 border-b-2 bg-ivory px-3 py-1.5 font-mono text-xs font-bold text-ink transition hover:bg-line/60 active:translate-y-[1px]"
          >
            ← Home
          </Link>

          <span className="inline-flex items-center gap-2 rounded-md border border-ink/25 bg-ivory px-3 py-1 font-mono text-xs font-bold uppercase tracking-[0.16em] text-ink">
            <span className="h-2 w-2 rounded-full bg-mustard" />
            Word Sprint
          </span>
        </div>

        <div className="mb-6 text-center sm:mb-8">
          <h1 className="font-display text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">
            Daily Leaderboard
          </h1>

          <p className="mt-2.5 text-sm leading-6 text-muted sm:text-base">
            The highest scores from today’s games.
          </p>
        </div>

        <section className="overflow-hidden rounded-xl border-[1.5px] border-ink/80 bg-ivory shadow-[0_3px_0_rgba(35,33,30,0.12)]">
          <div className="h-1.5 w-full bg-mustard" />

          {loading && (
            <div className="px-4 py-12 text-center sm:px-6">
              <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-muted sm:text-sm">
                Loading leaderboard...
              </p>
            </div>
          )}

          {error && (
            <div className="px-4 py-12 text-center sm:px-6">
              <p className="inline-block rounded-md border border-red-700/40 bg-red-50 px-3.5 py-1.5 font-mono text-xs font-bold text-red-700 sm:text-sm">
                {error}
              </p>
            </div>
          )}

          {!loading && !error && players.length === 0 && (
            <div className="px-4 py-12 text-center sm:px-6">
              <p className="font-display text-lg font-bold text-ink">
                No scores yet today
              </p>
              <p className="mt-1.5 text-sm text-muted">
                No scores have been recorded today. Start a sprint to claim the top spot.
              </p>
            </div>
          )}

          {!loading && !error && players.length > 0 && (
            <>
              <div className="flex items-center justify-between border-b border-line bg-paper/60 px-4 py-2.5 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-muted sm:px-6">
                <span>Rank &amp; Player</span>
                <span>Score</span>
              </div>

              <div className="divide-y divide-line">
                {players.map((player, index) => (
                  <div
                    key={`${player.username}-${index}`}
                    className={`flex items-center justify-between gap-3 px-4 py-3.5 transition-colors sm:px-6 sm:py-4 ${getRowAccentStyle(
                      index
                    )}`}
                  >
                    <div className="flex min-w-0 items-center gap-3 sm:gap-4">
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md border font-mono text-xs font-bold tabular-nums sm:h-9 sm:w-9 sm:text-sm ${getRankBadgeStyle(
                          index
                        )}`}
                      >
                        {index + 1}
                      </span>

                      <span className="truncate text-sm font-semibold text-ink sm:text-base">
                        {player.username}
                      </span>
                    </div>

                    <span className="shrink-0 font-mono text-base font-bold tabular-nums text-forest sm:text-lg">
                      {player.score}
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
        </section>
      </div>
    </main>
  );
}

export default Leaderboard;
