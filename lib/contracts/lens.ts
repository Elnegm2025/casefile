import type { Platform } from "../contracts";

export type LensSearchMode = "text" | "visual";

export type LensSearchRequest = { missionId: string } & (
  | { actionId: string; query?: never; mode?: never }
  | { actionId?: never; query: string; mode: LensSearchMode }
);

export interface LensTextExcerpt {
  text: string;
  timestampSeconds: number | null;
}

export interface LensFrameExcerpt {
  url: string;
  timestampSeconds: number;
  ocr: readonly string[];
}

export interface LensEvidenceCard {
  orianeId: string;
  platformId: string;
  platform: Platform;
  creator: string;
  title: string | null;
  caption: string | null;
  views: number | null;
  publishedAt: string;
  url: string;
  thumbnailUrl: string | null;
  playbackUrl: string | null;
  transcript: readonly LensTextExcerpt[];
  ocr: readonly LensTextExcerpt[];
  frames: readonly LensFrameExcerpt[];
}

export type LensSearchResponse = {
  query: string;
  mode: LensSearchMode;
  results: readonly LensEvidenceCard[];
  creditsCharged: number;
  remainingQuota: number;
} & (
  | { source: "live"; cachedAt?: never; creditsEstimated?: boolean }
  | { source: "cache"; cachedAt: string; replay?: true }
);

export interface LensError {
  kind: "quota" | "timeout" | "upstream" | "invalid" | "offline";
  message: string;
}
