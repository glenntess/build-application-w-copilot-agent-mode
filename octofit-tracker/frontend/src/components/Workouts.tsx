import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type Workout = {
  _id: string;
  title: string;
  focus: string;
  minutes: number;
  difficulty: string;
  reason: string;
};

const HARDCODED_USER_EMAIL = 'mona@example.com';

export default function Workouts() {
  const [suggestions, setSuggestions] = useState<Workout[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const encodedEmail = encodeURIComponent(HARDCODED_USER_EMAIL);
    getJson<{ suggestions: Workout[] }>(`/api/workouts/suggestions/${encodedEmail}`)
      .then((data) => setSuggestions(data.suggestions))
      .catch((err) => setError(err.message));
  }, []);

  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">Workout suggestions</h2>
        <p>Recommend workouts from activity patterns.</p>
        {error && (
          <div role="alert" className="alert alert-danger">
            Unable to load suggestions: {error}
          </div>
        )}
        {suggestions === null && !error && (
          <p role="status">Loading suggestions...</p>
        )}
        {suggestions !== null && suggestions.length === 0 && (
          <p>No workout suggestions available. Log some activities first!</p>
        )}
        {suggestions && suggestions.length > 0 && (
          <ul className="list-unstyled">
            {suggestions.map((workout) => (
              <li key={workout._id} className="mb-3 p-2 border-start ps-3">
                <strong>{workout.title}</strong>
                <br />
                <small>
                  Focus: {workout.focus} | {workout.minutes} min | {workout.difficulty}
                </small>
                <br />
                <em>{workout.reason}</em>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
