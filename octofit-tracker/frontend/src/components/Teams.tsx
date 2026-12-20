import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type Team = {
  _id: string;
  name: string;
  mascot: string;
  members: string[];
};

export default function Teams() {
  const [teams, setTeams] = useState<Team[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getJson<{ teams: Team[] }>('/api/teams')
      .then((data) => setTeams(data.teams))
      .catch((err) => setError(err.message));
  }, []);

  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">Teams</h2>
        <p>Manage teams and members.</p>
        {error && (
          <div role="alert" className="alert alert-danger">
            Unable to load teams: {error}
          </div>
        )}
        {teams === null && !error && (
          <p role="status">Loading teams...</p>
        )}
        {teams !== null && teams.length === 0 && (
          <p>No teams yet. Create one to get started!</p>
        )}
        {teams && teams.length > 0 && (
          <ul className="list-unstyled">
            {teams.map((team) => (
              <li key={team._id} className="mb-2">
                <strong>{team.name}</strong> ({team.mascot}) - {team.members.length} member{team.members.length !== 1 ? 's' : ''}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
