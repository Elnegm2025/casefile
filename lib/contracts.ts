export const modes = {
  "where-in-the-world": "Where in the World?",
  "common-thread": "The Common Thread",
  archaeology: "Internet Archaeology",
} as const;

export type Mode = keyof typeof modes;
export type Platform = "youtube" | "tiktok" | "instagram";

export interface EvidenceItem {
  orianeId: string;
  platform: Platform;
  creator: string;
  publishedAt: string;
  views: number;
  url: string;
  thumbnailUrl: string | null;
  playbackUrl: string | null;
  cueSeconds: number;
  clue: string;
  relevance: string;
}

export interface Case {
  id: string;
  mode: Mode;
  releaseDate: string;
  title: string;
  briefing: string;
  evidence: [EvidenceItem, EvidenceItem, EvidenceItem];
  choices: [string, string, string, string];
  answerIndex: number;
  hints: [string, string];
  reveal: string;
  verificationUrl: string;
}
