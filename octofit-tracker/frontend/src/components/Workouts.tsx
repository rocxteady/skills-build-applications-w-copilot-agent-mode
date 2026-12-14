import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type WorkoutSuggestion = {
  title: string;
  reason: string;
};

type WorkoutsResponse = {
  suggestions: WorkoutSuggestion[];
};

const userEmail = 'mona@example.com';
const loadWorkouts = () =>
  getJson<WorkoutsResponse>(`/api/workouts/suggestions/${encodeURIComponent(userEmail)}`);

export default function Workouts() {
  return (
    <CapabilityCard<WorkoutsResponse>
      title="Workout suggestions"
      description="Recommend workouts from activity patterns."
      load={loadWorkouts}
      emptyText="No workout suggestions available."
      isEmpty={(data) => data.suggestions.length === 0}
      renderSuccess={(data) => (
        <ul>
          {data.suggestions.map((suggestion, index) => (
            <li key={index}>
              {suggestion.title} - {suggestion.reason}
            </li>
          ))}
        </ul>
      )}
    />
  );
}
