import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Activity = {
  type: string;
  minutes: number;
  points: number;
};

type ActivitiesResponse = {
  activities: Activity[];
};

const loadActivities = () => getJson<ActivitiesResponse>('/api/activities');

export default function Activities() {
  return (
    <CapabilityCard<ActivitiesResponse>
      title="Activities"
      description="Track student activity minutes and points."
      load={loadActivities}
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
