import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type LeaderboardEntry = {
  rank: number;
  teamName: string;
  totalPoints: number;
};

export default function Leaderboard() {
  const [entries, setEntries] = useState<LeaderboardEntry[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getJson<{ leaderboard: LeaderboardEntry[] }>('/api/leaderboard')
      .then((data) => setEntries(data.leaderboard))
      .catch((err) => setError(err.message));
  }, []);

  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">Leaderboard</h2>
        <p>Compare team point totals.</p>
        {error && (
          <div role="alert" className="alert alert-danger">
            Unable to load leaderboard: {error}
          </div>
        )}
        {entries === null && !error && (
          <p role="status">Loading leaderboard...</p>
        )}
        {entries !== null && entries.length === 0 && (
          <p>No rankings yet. Teams earn points through activities!</p>
        )}
        {entries && entries.length > 0 && (
          <ol className="list-group">
            {entries.map((entry) => (
              <li key={entry.teamName} className="list-group-item d-flex justify-content-between">
                <span>
                  #{entry.rank} <strong>{entry.teamName}</strong>
                </span>
                <span>{entry.totalPoints} points</span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}
