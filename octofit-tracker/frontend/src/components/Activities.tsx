import { CapabilityCard } from './CapabilityCard.js';

type Activity = {
  type: string;
  minutes: number;
  points: number;
};

type ActivitiesResponse = {
  activities: Activity[];
};

export default function Activities() {
  return (
    <CapabilityCard<ActivitiesResponse>
      title="Activities"
      description="Track student activity minutes and points."
      path="/api/activities"
      emptyText="No activities recorded."
      isEmpty={(data) => data.activities.length === 0}
      renderSuccess={(data) => (
        <ul>
          {data.activities.map((activity, index) => (
            <li key={index}>
              {activity.type} - {activity.minutes} minutes - {activity.points} points
            </li>
          ))}
        </ul>
      )}
    />
  );
}
