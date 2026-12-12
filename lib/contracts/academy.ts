import type { CaseTheme } from "./case";
import type { Skill, SkillAward } from "./mastery";

export type AcademyNodeState = "locked" | "current" | "completed";

export type LessonChallengeRef =
  | { kind: "exercise"; id: string }
  | { kind: "case"; id: string }
  | { kind: "mission"; id: string };

export type LessonCompletionCondition =
  | { kind: "correct-answer" }
  | { kind: "discover-evidence"; minimumRelevantSources: number }
  | { kind: "full-deduction" };

export interface Lesson {
  id: string;
  title: string;
  skill: Skill;
  objective: string;
  challenge: LessonChallengeRef;
  completionCondition: LessonCompletionCondition;
  reward: SkillAward;
  unlocks: readonly string[];
}

export interface Chapter {
  id: string;
  title: string;
  theme: CaseTheme;
  lessons: readonly Lesson[];
}
