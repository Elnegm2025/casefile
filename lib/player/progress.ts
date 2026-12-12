import type { CompletedCase, Progress } from "@/lib/contracts/index";

export type Attempt = CompletedCase & { xp: number };

export function earnedXp(correct: boolean, hints: number) {
  return correct ? Math.max(40, 120 - hints * 20) : 25;
}

export function progressFrom(attempts: readonly Attempt[], now = new Date()): Progress {
  const xp = attempts.reduce((total, attempt) => total + attempt.xp, 0);
  const correctCount = attempts.filter((entry) => entry.correct).length;
  const streak = activityStreak(attempts.map(({ completedAt }) => completedAt), now);
  return {
    xp, level: 1 + Math.floor(xp / 200), completedCases: attempts,
    correctRate: attempts.length ? correctCount / attempts.length : 0, streak,
    achievements: [
      ...(attempts.length ? ["First investigation completed"] : []),
      ...(correctCount ? ["Sharp instincts"] : []),
      ...(streak >= 3 ? ["Three-day trail"] : []),
      ...(attempts.length >= 5 ? ["Case collector"] : []),
    ],
  };
}

export function activityStreak(events: readonly string[], now = new Date()) {
  const days = new Set(events.map((event) => event.slice(0, 10)));
  const date = new Date(now);
  if (!days.has(date.toISOString().slice(0, 10))) date.setUTCDate(date.getUTCDate() - 1);
  let streak = 0;
  while (days.has(date.toISOString().slice(0, 10))) {
    streak++;
    date.setUTCDate(date.getUTCDate() - 1);
  }
  return streak;
}
