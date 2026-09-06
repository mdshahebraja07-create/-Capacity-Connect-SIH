import { executeRawSql } from '../db/index.ts';
import crypto from 'crypto';

export async function recordTraineeActivity(
  traineeId: string,
  durationMinutes: number,
  activityType: 'MODULE' | 'ASSESSMENT' | 'RESOURCE_VIEW'
) {
  const todayStr = new Date().toISOString().slice(0, 10); // 'YYYY-MM-DD'
  const id = 'act_' + crypto.randomUUID().replace(/-/g, '').slice(0, 16);

  await executeRawSql(
    `INSERT INTO learning_activity (id, trainee_id, activity_date, duration_minutes, activity_type, created_at)
     VALUES ($1, $2, $3, $4, $5, NOW())`,
    [id, traineeId, todayStr, durationMinutes, activityType]
  );
}

export async function calculateTraineeStreak(traineeId: string): Promise<{
  currentStreak: number;
  totalDays: number;
  totalDurationMinutes: number;
  lastActiveDate: string | null;
}> {
  const res = await executeRawSql(
    `SELECT activity_date, SUM(duration_minutes) as day_duration
     FROM learning_activity
     WHERE trainee_id = $1
     GROUP BY activity_date
     ORDER BY activity_date DESC`,
    [traineeId]
  );

  if (!res || !res.rows || res.rows.length === 0) {
    return {
      currentStreak: 0,
      totalDays: 0,
      totalDurationMinutes: 0,
      lastActiveDate: null,
    };
  }

  let totalDuration = 0;
  for (const row of res.rows) {
    totalDuration += parseInt(row.day_duration || '0', 10);
  }

  const uniqueDates = res.rows.map((r: any) => r.activity_date);
  const totalDays = uniqueDates.length;
  const latestDateStr = uniqueDates[0];

  const now = new Date();
  const todayStr = now.toISOString().slice(0, 10);
  const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const yesterdayStr = yesterday.toISOString().slice(0, 10);

  // Check if active today or yesterday
  if (latestDateStr !== todayStr && latestDateStr !== yesterdayStr) {
    return {
      currentStreak: 0,
      totalDays,
      totalDurationMinutes: totalDuration,
      lastActiveDate: latestDateStr,
    };
  }

  let streak = 0;
  let checkDate = new Date(latestDateStr);

  for (let i = 0; i < uniqueDates.length; i++) {
    const expectedStr = checkDate.toISOString().slice(0, 10);
    if (uniqueDates[i] === expectedStr) {
      streak++;
      checkDate = new Date(checkDate.getTime() - 24 * 60 * 60 * 1000);
    } else {
      break;
    }
  }

  return {
    currentStreak: streak,
    totalDays,
    totalDurationMinutes: totalDuration,
    lastActiveDate: latestDateStr,
  };
}
