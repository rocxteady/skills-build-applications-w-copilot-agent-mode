import { CapabilityCard } from './CapabilityCard.js';

type WorkoutSuggestion = {
  title: string;
  reason: string;
};

type WorkoutsResponse = {
  suggestions: WorkoutSuggestion[];
};

export default function Workouts() {
  const userEmail = 'mona@example.com';

  return (
    <CapabilityCard<WorkoutsResponse>
      title="Workout suggestions"
      description="Recommend workouts from activity patterns."
      path={`/api/workouts/suggestions/${encodeURIComponent(userEmail)}`}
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
