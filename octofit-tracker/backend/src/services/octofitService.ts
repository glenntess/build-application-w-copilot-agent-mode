import mongoose from 'mongoose';
import { Activity, Team, User, Workout } from '../models/index.js';

function isValidObjectId(id: unknown): id is string {
  return typeof id === 'string' && mongoose.Types.ObjectId.isValid(id);
}

function calculatePoints(minutes: number, type: string): number {
  const multipliers: Record<string, number> = {
    run: 1,
    swim: 1.5,
    bike: 1.2,
    hike: 1,
    walk: 0.5,
    cycle: 1.2,
    strength: 1.5,
  };
  return Math.round(minutes * (multipliers[type] ?? 1));
}

export async function listActivities() {
  const activities = await Activity.find().lean();
  return activities.map((activity) => ({
    ...activity,
    user: activity.user.toString(),
    team: activity.team.toString(),
  }));
}

export async function createActivity(input: unknown) {
  if (!input || typeof input !== 'object') {
    throw Object.assign(new Error('Activity data is required'), { status: 400 });
  }

  const { userId, teamId, type, minutes } = input as Record<string, unknown>;

  if (!userId || !isValidObjectId(userId)) {
    throw Object.assign(new Error('userId must be a valid ObjectId'), { status: 400 });
  }
  if (!teamId || !isValidObjectId(teamId)) {
    throw Object.assign(new Error('teamId must be a valid ObjectId'), { status: 400 });
  }
  if (!type || typeof type !== 'string') {
    throw Object.assign(new Error('type is required and must be a string'), { status: 400 });
  }
  if (minutes === undefined || typeof minutes !== 'number' || minutes <= 0) {
    throw Object.assign(new Error('minutes must be a positive number'), { status: 400 });
  }

  const user = await User.findById(userId);
  if (!user) {
    throw Object.assign(new Error('User not found'), { status: 400 });
  }

  const team = await Team.findById(teamId);
  if (!team) {
    throw Object.assign(new Error('Team not found'), { status: 400 });
  }

  const points = calculatePoints(minutes, type);
  const activity = await Activity.create({
    user: userId,
    team: teamId,
    type,
    minutes,
    points,
    occurredAt: new Date(),
  });

  const doc = activity.toObject();
  return {
    ...doc,
    user: doc.user.toString(),
    team: doc.team.toString(),
  };
}

export async function listTeams() {
  const teams = await Team.find().lean();
  return teams.map((team) => ({
    ...team,
    members: team.members.map((id) => id.toString()),
  }));
}

export async function createTeam(input: unknown) {
  if (!input || typeof input !== 'object') {
    throw Object.assign(new Error('Team data is required'), { status: 400 });
  }

  const { name, mascot, members } = input as Record<string, unknown>;

  if (!name || typeof name !== 'string') {
    throw Object.assign(new Error('name is required and must be a string'), { status: 400 });
  }

  const team = await Team.create({
    name,
    mascot: mascot ?? '',
    members: (Array.isArray(members) ? members.filter((m) => typeof m === 'string') : []) ?? [],
  });

  const doc = team.toObject();
  return {
    ...doc,
    members: doc.members.map((id) => id.toString()),
  };
}

export async function getLeaderboard() {
  const teamPoints = await Activity.aggregate([
    {
      $group: {
        _id: '$team',
        totalPoints: { $sum: '$points' },
      },
    },
    {
      $lookup: {
        from: 'teams',
        localField: '_id',
        foreignField: '_id',
        as: 'teamData',
      },
    },
    {
      $unwind: '$teamData',
    },
    {
      $sort: { totalPoints: -1 },
    },
  ]);

  return teamPoints.map((entry, index) => ({
    teamName: entry.teamData.name,
    totalPoints: entry.totalPoints,
    rank: index + 1,
  }));
}

export async function suggestWorkouts(userEmail: string) {
  const user = await User.findOne({ email: userEmail });
  if (!user) {
    throw Object.assign(new Error('User not found'), { status: 404 });
  }

  const activities = await Activity.find({ user: user._id }).sort({ occurredAt: -1 }).lean();

  let suggestFocus = user.fitnessGoal;
  if (activities.length > 0) {
    const recentType = activities[0].type;
    const workoutByFocus: Record<string, typeof Workout> = {
      run: 'endurance',
      swim: 'endurance',
      bike: 'endurance',
      hike: 'endurance',
      walk: 'endurance',
      cycle: 'endurance',
      strength: 'strength',
    };
    suggestFocus = workoutByFocus[recentType] ?? user.fitnessGoal;
  }

  const suggestions = await Workout.find({ focus: suggestFocus }).lean();
  if (suggestions.length === 0) {
    return [];
  }

  return suggestions.map((workout) => ({
    ...workout,
    reason:
      activities.length > 0
        ? `Matching your recent ${activities[0].type} activity and ${suggestFocus} focus`
        : `Matches your ${suggestFocus} goal`,
  }));
}

export { User };
