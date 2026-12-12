import type { EvidenceItem as LegacyEvidenceItem } from "../contracts";

export const mechanics = [
  "connect-the-dots",
  "eagle-eye",
  "odd-one-out",
  "time-warp",
  "where-in-the-world",
] as const;

export const difficulties = ["curious", "detective", "mastermind"] as const;

export const interests = [
  "internet-culture",
  "travel",
  "food",
  "music",
  "sports",
  "fashion",
  "technology",
  "wildlife",
  "entertainment",
  "history",
] as const;

export type Mechanic = (typeof mechanics)[number];
export type Difficulty = (typeof difficulties)[number];
export type Interest = (typeof interests)[number];

export interface EvidenceExcerpt {
  kind: "visual" | "spoken" | "ocr";
  excerpt: string;
  timestampSeconds: number | null;
}

export interface EvidenceItem extends LegacyEvidenceItem {
  primaryContext: string;
  evidence: readonly [EvidenceExcerpt, ...EvidenceExcerpt[]];
  connectionToAnswer: string;
  role: "primary" | "incidental";
  leakRisk: "none" | "low" | "high";
  revealStage: Partial<Record<
    keyof LegacyEvidenceItem | "primaryContext" | "evidence" | "connectionToAnswer",
    "evidence" | "reveal"
  >>;
}

export interface CaseTheme {
  palette: { light: string; dark: string };
  poster: { url: string; alt: string } | null;
}

interface CaseFields {
  id: string;
  releaseDate: string;
  title: string;
  briefing: string;
  interests: readonly Interest[];
  difficulty: Difficulty;
  theme: CaseTheme;
  question: string;
  answer: string;
  distractors: readonly string[];
  evidence: readonly EvidenceItem[];
  hints: readonly string[];
  explanations: { summary: string; byEvidenceId: Readonly<Record<string, string>> };
  verificationUrl: string;
}

export type CaseV2 = CaseFields & (
  | { mechanic: "time-warp"; answerOrder: readonly string[] }
  | { mechanic: Exclude<Mechanic, "time-warp"> }
);
