import { skills, type AwardKey, type DeductionResult, type MasteryProgress, type SkillAward } from "../contracts/index";
import { lessonState, starterChapter } from "../academy/chapter";

export const skillNames = {
  observation: "Observation", discovery: "Discovery", connections: "Connections",
  verification: "Verification", deduction: "Deduction",
};

export const abilities = {
  observation: "Field eye", discovery: "Lens operator", connections: "Pattern finder",
  verification: "Source checker", deduction: "Theory builder",
};

export type Mistake = { lessonId: string; feedback: string; outcome: DeductionResult["outcome"] | "exercise" };
export type AcademyProgress = {
  completed: readonly string[];
  attempts: Readonly<Partial<Record<string, number>>>;
  awards: MasteryProgress["awards"];
  mistakes: readonly Mistake[];
  dailyTarget: number;
  activeLessonId: string | null;
};

export const initialAcademy: AcademyProgress = {
  completed: [], attempts: {}, awards: {}, mistakes: [], dailyTarget: 40, activeLessonId: null,
};

export function academyBadges(completed: readonly string[]) {
  return [
    ...(completed.includes("observation") ? ["First Field Note"] : []),
    ...(completed.includes("lens") ? ["Trail Finder"] : []),
    ...(starterChapter.lessons.every(({ id }) => completed.includes(id)) ? ["Field Training Graduate"] : []),
  ];
}

export function applyLessonAttempt(state: AcademyProgress, id: string, completed: boolean,
  feedback: string, outcome: Mistake["outcome"], now: string, serverAwards: readonly SkillAward[] = []): AcademyProgress {
  const lesson = starterChapter.lessons.find((entry) => entry.id === id);
  if (!lesson || lessonState(starterChapter, state.completed, id) !== "current") return state;
  const attempt = (state.attempts[id] ?? 0) + 1;
  const key: AwardKey = `lesson:${id}:${attempt}`;
  const best = new Map<SkillAward["skill"], number>();
  const proposed = completed ? [...serverAwards, lesson.reward] : serverAwards;
  for (const { skill, points } of proposed) {
    if (skills.includes(skill) && Number.isSafeInteger(points) && points > 0) best.set(skill, Math.max(best.get(skill) ?? 0, points));
  }
  const already = Object.values(state.awards).filter((record) => record?.lessonId === id).flatMap((record) => record?.awards ?? []);
  const awards = [...best].flatMap(([skill, points]) => {
    const delta = points - already.filter((award) => award.skill === skill).reduce((sum, award) => sum + award.points, 0);
    return delta > 0 ? [{ skill, points: delta }] : [];
  });
  const otherMistakes = state.mistakes.filter((mistake) => mistake.lessonId !== id);
  return {
    ...state, attempts: { ...state.attempts, [id]: attempt },
    completed: completed ? [...state.completed, id] : state.completed,
    awards: awards.length ? { ...state.awards, [key]: { lessonId: id, attempt, awardedAt: now, awards } } : state.awards,
    mistakes: completed ? otherMistakes : [...otherMistakes, { lessonId: id, feedback, outcome }],
  };
}

export function masteryFrom(state: AcademyProgress, date: string): MasteryProgress {
  const totals: Record<(typeof skills)[number], number> = {
    observation: 0, discovery: 0, connections: 0, verification: 0, deduction: 0,
  };
  let earnedPoints = 0;
  for (const record of Object.values(state.awards)) {
    for (const { skill, points } of record?.awards ?? []) {
      totals[skill] += points;
      if (record?.awardedAt.slice(0, 10) === date) earnedPoints += points;
    }
  }
  return {
    skills: {
      observation: skillLevel(totals.observation), discovery: skillLevel(totals.discovery),
      connections: skillLevel(totals.connections), verification: skillLevel(totals.verification), deduction: skillLevel(totals.deduction),
    },
    awards: state.awards, dailyGoal: { date, targetPoints: state.dailyTarget, earnedPoints },
  };
}

function skillLevel(points: number) { return { points, level: Math.floor(points / 20) }; }

export function rankFrom(points: number) {
  if (points >= 120) return { name: "Lead Investigator", next: null, floor: 120 };
  if (points >= 40) return { name: "Field Detective", next: 120, floor: 40 };
  return { name: "Cadet", next: 40, floor: 0 };
}
