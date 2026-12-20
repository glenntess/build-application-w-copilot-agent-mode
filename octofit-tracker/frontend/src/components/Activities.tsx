import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type Activity = {
  _id: string;
  user: string;
  team: string;
  type: string;
  minutes: number;
  points: number;
  occurredAt: string;
};

export default function Activities() {
  const [activities, setActivities] = useState<Activity[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getJson<{ activities: Activity[] }>('/api/activities')
      .then((data) => setActivities(data.activities))
      .catch((err) => setError(err.message));
  }, []);

  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">Activities</h2>
        <p>Track student activity minutes and points.</p>
        {error && (
          <div role="alert" className="alert alert-danger">
            Unable to load activities: {error}
          </div>
        )}
        {activities === null && !error && (
          <p role="status">Loading activities...</p>
        )}
        {activities !== null && activities.length === 0 && (
          <p>No activities yet. Start tracking!</p>
        )}
        {activities && activities.length > 0 && (
          <ul className="list-unstyled">
            {activities.map((activity) => (
              <li key={activity._id} className="mb-2">
                <strong>{activity.type}</strong>: {activity.minutes} min, {activity.points} points
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
