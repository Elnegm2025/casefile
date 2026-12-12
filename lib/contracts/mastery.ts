export const skills = ["observation", "discovery", "connections", "verification", "deduction"] as const;

export type Skill = (typeof skills)[number];

export interface SkillMastery {
  points: number;
  level: number;
}

export interface SkillAward {
  skill: Skill;
  points: number;
}

export type AwardSource = { lessonId: string; caseId?: never } | { caseId: string; lessonId?: never };
export type AwardKey = `lesson:${string}:${number}` | `case:${string}:${number}`;

export type AwardRecord = AwardSource & {
  attempt: number;
  awardedAt: string;
  awards: readonly SkillAward[];
};

export interface DailyGoal {
  date: string;
  targetPoints: number;
  earnedPoints: number;
}

export interface MasteryProgress {
  skills: Readonly<Record<Skill, SkillMastery>>;
  awards: Readonly<Partial<Record<AwardKey, AwardRecord>>>;
  dailyGoal: DailyGoal;
}
