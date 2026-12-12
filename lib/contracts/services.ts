import type { CaseV2 } from "./case";
import type { CompletedCase, PlayerProfile, Progress } from "./player";

export interface CaseStore {
  list(): Promise<readonly CaseV2[]>;
  get(id: string): Promise<CaseV2 | undefined>;
  put(entry: CaseV2): Promise<void>;
  markPlayed(playerId: string, attempt: CompletedCase): Promise<readonly CompletedCase[]>;
}

export interface RecommendationInput {
  profile: PlayerProfile | null;
  progress: Progress;
  cases: readonly CaseV2[];
}

export type RecommendCases = (input: RecommendationInput) => readonly CaseV2[];
