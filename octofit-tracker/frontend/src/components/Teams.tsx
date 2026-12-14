import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Team = {
  name: string;
  members: string[];
  memberNames?: string[];
};

type TeamsResponse = {
  teams: Team[];
};

const loadTeams = () => getJson<TeamsResponse>('/api/teams');

export default function Teams() {
  return (
    <CapabilityCard<TeamsResponse>
      title="Teams"
      description="Manage teams and members."
      load={loadTeams}
      emptyText="No teams found."
      isEmpty={(data) => data.teams.length === 0}
      renderSuccess={(data) => (
        <ul>
          {data.teams.map((team, index) => {
            const displayedMembers = team.memberNames?.length ? team.memberNames : team.members;
            return (
              <li key={index}>
                {team.name}
                {displayedMembers.length > 0 && ` - ${displayedMembers.join(', ')}`}
              </li>
            );
          })}
        </ul>
      )}
    />
  );
}
