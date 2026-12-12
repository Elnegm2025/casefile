import type { Difficulty, Interest, Mechanic } from "./case";

export interface AvatarConfig {
  emoji: string;
  background: string;
}

export interface PlayerProfile {
  nickname: string;
  avatar: AvatarConfig;
  interests: readonly Interest[];
  difficulty: Difficulty;
  preferredMechanics: readonly Mechanic[];
}

export interface CompletedCase {
  caseId: string;
  completedAt: string;
  correct: boolean;
}

export interface Progress {
  xp: number;
  level: number;
  completedCases: readonly CompletedCase[];
  correctRate: number;
  streak: number;
  achievements: readonly string[];
}
