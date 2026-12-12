import { v2Cases } from "../../data/cases/v2";
import type { CaseStore, CaseV2, CompletedCase } from "../contracts/index";

export class StaticCaseStore implements CaseStore {
  private readonly cases: Map<string, CaseV2>;
  private readonly attempts = new Map<string, Map<string, CompletedCase>>();

  constructor(seed: readonly CaseV2[] = v2Cases) {
    this.cases = new Map(seed.map((entry) => [entry.id, structuredClone(entry)]));
  }

  async list(): Promise<readonly CaseV2[]> {
    return structuredClone([...this.cases.values()].sort((a, b) => b.releaseDate.localeCompare(a.releaseDate)));
  }

  async get(id: string): Promise<CaseV2 | undefined> {
    return structuredClone(this.cases.get(id));
  }

  async put(entry: CaseV2): Promise<void> {
    this.cases.set(entry.id, structuredClone(entry));
  }

  async markPlayed(playerId: string, attempt: CompletedCase): Promise<readonly CompletedCase[]> {
    if (!this.cases.has(attempt.caseId)) throw new Error("Cannot mark an unknown case as played.");
    const played = this.attempts.get(playerId) ?? new Map<string, CompletedCase>();
    if (!played.has(attempt.caseId)) played.set(attempt.caseId, structuredClone(attempt));
    this.attempts.set(playerId, played);
    return structuredClone([...played.values()]);
  }
}
