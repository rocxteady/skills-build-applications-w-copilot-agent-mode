import { Activity, Team, User, Workout } from '../models/index.js';
import mongoose from 'mongoose';

function clientError(message: string) {
  return Object.assign(new Error(message), { status: 400 });
}

export async function listActivities() {
  return Activity.find().lean();
}

export async function createActivity(input: unknown) {
  if (!input || typeof input !== 'object') {
    throw clientError('Invalid activity');
  }

  const { userId, teamId, type, minutes } = input as Record<string, unknown>;
  if (
    typeof userId !== 'string'
    || typeof teamId !== 'string'
    || typeof type !== 'string'
    || !type.trim()
    || typeof minutes !== 'number'
    || !Number.isFinite(minutes)
    || minutes < 1
  ) {
    throw clientError('userId, teamId, type, and positive minutes are required');
  }
  if (!mongoose.isValidObjectId(userId) || !mongoose.isValidObjectId(teamId)) {
    throw clientError('Activity references must be valid ObjectIds');
  }

  const [user, team] = await Promise.all([
    User.findById(userId).lean(),
    Team.findById(teamId).lean(),
  ]);
  if (!user || !team) {
    throw clientError('Activity references must identify existing records');
  }

  return Activity.create({
    user: user._id,
    team: team._id,
    type: type.trim(),
    minutes,
    points: minutes,
    occurredAt: new Date(),
  });
}

export async function listTeams() {
  const teams = await Team.find().lean();
  const memberIds = teams.flatMap((team) => team.members);
  const members = memberIds.length
    ? await User.find({ _id: { $in: memberIds } }).select('_id name').lean()
    : [];
  const namesById = new Map(members.map((member) => [member._id.toString(), member.name]));

  return teams.map((team) => ({
    ...team,
    memberNames: team.members
      .map((memberId) => namesById.get(memberId.toString()))
      .filter((name): name is string => name !== undefined),
  }));
}

export async function createTeam(input: unknown) {
  if (!input || typeof input !== 'object') {
    throw clientError('Invalid team');
  }

  const { name, mascot, members } = input as Record<string, unknown>;
  if (typeof name !== 'string' || !name.trim() || typeof mascot !== 'string' || !mascot.trim()) {
    throw clientError('Team name and mascot are required');
  }

  if (members !== undefined && !Array.isArray(members)) {
    throw clientError('Team members must be an array');
  }

  const memberIds = (members as unknown[] | undefined)?.filter((id): id is string => typeof id === 'string') ?? [];
  if (memberIds.length !== (members as unknown[] | undefined)?.length) {
    throw clientError('Team member IDs must be valid ObjectIds');
  }
  if (memberIds.some((id) => !mongoose.isValidObjectId(id))) {
    throw clientError('Team member IDs must be valid ObjectIds');
  }

  const existingMembers = memberIds.length
    ? await User.find({ _id: { $in: memberIds } }).select('_id').lean()
    : [];
  if (existingMembers.length !== new Set(memberIds).size) {
    throw clientError('Team members must identify existing users');
  }

  const team = await Team.create({
    name: name.trim(),
    mascot: mascot.trim(),
    members: existingMembers.map((member) => member._id),
  });

  if (existingMembers.length > 0) {
    const assignedMemberIds = existingMembers.map((member) => member._id);
    await Team.updateMany(
      { _id: { $ne: team._id }, members: { $in: assignedMemberIds } },
      { $pull: { members: { $in: assignedMemberIds } } },
    );
    await User.updateMany(
      { _id: { $in: assignedMemberIds } },
      { $set: { team: team._id } },
    );
  }

  return team;
}

export async function getLeaderboard() {
  const totals = await Activity.aggregate([
    { $group: { _id: '$team', totalPoints: { $sum: '$points' } } },
  ]);

  if (totals.length === 0) return [];

  const teamIds = totals.map((entry) => entry._id);
  const teams = await Team.find({ _id: { $in: teamIds } }).lean();
  const teamsById = new Map(teams.map((team) => [team._id.toString(), team]));

  return totals
    .map((entry) => ({
      teamName: teamsById.get(entry._id.toString())?.name,
      totalPoints: entry.totalPoints,
    }))
    .filter((entry) => entry.teamName !== undefined)
    .sort((a, b) => b.totalPoints - a.totalPoints)
    .map((entry, index) => ({ ...entry, rank: index + 1 }));
}

export async function suggestWorkouts(userEmail: string) {
  const user = await User.findOne({ email: userEmail }).lean();
  if (!user) {
    throw Object.assign(new Error('User not found'), { status: 404 });
  }

  const recentActivity = await Activity.findOne({ user: user._id })
    .sort({ occurredAt: -1 })
    .lean();

  const activityFocus = recentActivity?.type === 'run'
    ? 'endurance'
    : recentActivity?.type === 'cycle'
      ? 'cardio'
      : recentActivity?.type === 'strength'
        ? 'strength'
        : undefined;
  const focus = activityFocus ?? user.fitnessGoal;

  const workout = await Workout.findOne({ focus }).lean();
  if (!workout) {
    if (activityFocus) {
      const goalWorkout = await Workout.findOne({ focus: user.fitnessGoal }).lean();
      if (goalWorkout) {
        return [{ ...goalWorkout, reason: `${user.fitnessGoal} goal supports this workout` }];
      }
    }
    return [];
  }

  const reason = activityFocus
    ? `${recentActivity?.type} activity supports a ${focus} workout`
    : `${user.fitnessGoal} goal supports a ${focus} workout`;
  return [{ ...workout, reason }];
}

export { User };
