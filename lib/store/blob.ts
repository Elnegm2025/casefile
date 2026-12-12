import type { CaseStore, CaseV2, CompletedCase } from "../contracts/index";

const unavailable = () => new Error("Vercel Blob case storage is not configured.");

export class BlobCaseStore implements CaseStore {
  async list(): Promise<readonly CaseV2[]> {
    throw unavailable();
  }

  async get(): Promise<CaseV2 | undefined> {
    throw unavailable();
  }

  async put(): Promise<void> {
    throw unavailable();
  }

  async markPlayed(): Promise<readonly CompletedCase[]> {
    throw unavailable();
  }
}
