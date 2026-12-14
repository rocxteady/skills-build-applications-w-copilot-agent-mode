import { CapabilityCard } from './CapabilityCard.js';

type Team = {
  name: string;
  members: string[];
};

type TeamsResponse = {
  teams: Team[];
};

export default function Teams() {
  return (
    <CapabilityCard<TeamsResponse>
      title="Teams"
      description="Manage teams and members."
      path="/api/teams"
      emptyText="No teams found."
      isEmpty={(data) => data.teams.length === 0}
      renderSuccess={(data) => (
        <ul>
          {data.teams.map((team, index) => (
            <li key={index}>
              {team.name}
              {team.members.length > 0 && ` - ${team.members.join(', ')}`}
            </li>
          ))}
        </ul>
      )}
    />
  );
}
