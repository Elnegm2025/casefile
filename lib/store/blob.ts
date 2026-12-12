import { createHash } from "node:crypto";
import { BlobPreconditionFailedError, get, put } from "@vercel/blob";
import { caseSeeds } from "../../data/cases/v2";
import type { CaseStore, CaseV2, CompletedCase } from "../contracts/index";
import { caseFingerprint } from "../pipeline/evidence";

type Document<T> = { etag: string; data: T };
export interface BlobDocuments {
  read<T>(path: string): Promise<Document<T> | null>;
  write(path: string, data: unknown, etag: string | null): Promise<boolean>;
}

export function privateBlobDocuments(token = process.env.BLOB_READ_WRITE_TOKEN): BlobDocuments | undefined {
  if (!token) return;
  async function read<T>(path: string): Promise<Document<T> | null> {
    const result = await get(path, { token, access: "private", useCache: false, abortSignal: AbortSignal.timeout(4000) });
    if (!result) return null;
    if (result.statusCode !== 200) throw new Error("Unexpected Blob response.");
    return { etag: result.blob.etag, data: await new Response(result.stream).json() as T };
  }
  return {
    read,
    async write(path, data, etag) {
      try {
        await put(path, JSON.stringify(data), {
          token, access: "private", contentType: "application/json", addRandomSuffix: false,
          ...(etag === null ? { allowOverwrite: false } : { ifMatch: etag }),
          abortSignal: AbortSignal.timeout(4000),
        });
        return true;
      } catch (error) {
        if (error instanceof BlobPreconditionFailedError || etag === null && await read(path)) return false;
        throw error;
      }
    },
  };
}

const prefix = "casefile/v2";
const libraryPath = `${prefix}/library.json`;

async function change<T>(docs: BlobDocuments, path: string, update: (previous: T | undefined) => T | undefined) {
  for (let attempt = 0; attempt < 4; attempt++) {
    const previous = await docs.read<T>(path);
    const next = update(previous?.data);
    if (next === undefined) return;
    if (await docs.write(path, next, previous?.etag ?? null)) return next;
  }
  throw new Error("Concurrent Blob changes prevented a safe write.");
}

export class BlobCaseStore implements CaseStore {
  constructor(private readonly docs = privateBlobDocuments(), private readonly seed: readonly CaseV2[] = caseSeeds) {}

  private requiredDocuments() {
    if (!this.docs) throw new Error("Vercel Blob case storage is not configured.");
    return this.docs;
  }

  async listForGeneration(): Promise<readonly CaseV2[]> {
    const dynamic = await this.requiredDocuments().read<CaseV2[]>(libraryPath);
    return this.merge(dynamic?.data ?? []);
  }

  private merge(dynamic: readonly CaseV2[]) {
    const ids = new Set<string>(), fingerprints = new Set<string>();
    return structuredClone([...this.seed, ...dynamic].filter((entry) => {
      const fingerprint = caseFingerprint(entry);
      if (ids.has(entry.id) || fingerprints.has(fingerprint)) return false;
      ids.add(entry.id);
      fingerprints.add(fingerprint);
      return true;
    }).sort((a, b) => b.releaseDate.localeCompare(a.releaseDate) || a.id.localeCompare(b.id)));
  }

  async list(): Promise<readonly CaseV2[]> {
    try {
      return await this.listForGeneration();
    } catch {
      return this.merge([]);
    }
  }

  async get(id: string): Promise<CaseV2 | undefined> {
    return (await this.list()).find((entry) => entry.id === id);
  }

  async putIfNew(entry: CaseV2): Promise<boolean> {
    const fingerprint = caseFingerprint(entry);
    const inserted = await change<CaseV2[]>(this.requiredDocuments(), libraryPath, (old = []) => {
      if ([...old, ...this.seed].some((item) => item.id === entry.id || caseFingerprint(item) === fingerprint)) return;
      return [...old, entry];
    });
    return inserted !== undefined;
  }

  async put(entry: CaseV2): Promise<void> {
    await this.putIfNew(entry);
  }

  async played(playerId: string): Promise<readonly CompletedCase[]> {
    return (await this.requiredDocuments().read<CompletedCase[]>(this.attemptsPath(playerId)))?.data ?? [];
  }

  private attemptsPath(playerId: string) {
    if (!playerId.trim() || playerId.length > 256) throw new Error("Invalid player ID.");
    return `${prefix}/attempts/${createHash("sha256").update(playerId).digest("hex")}.json`;
  }

  async markPlayed(playerId: string, attempt: CompletedCase): Promise<readonly CompletedCase[]> {
    if (!(await this.get(attempt.caseId))) throw new Error("Cannot mark an unknown case as played.");
    const path = this.attemptsPath(playerId);
    const recorded = await change<CompletedCase[]>(this.requiredDocuments(), path, (old = []) => {
      if (old.some(({ caseId }) => caseId === attempt.caseId)) return;
      return [...old, attempt];
    });
    return recorded ?? await this.played(playerId);
  }

  async reserveGenerationCredits(date: Date, requestCredits: number, dailyCredits: number): Promise<boolean> {
    const path = `${prefix}/quotas/${date.toISOString().slice(0, 10)}.json`;
    const reserve = await change<{ credits: number }>(this.requiredDocuments(), path, (old = { credits: 0 }) => {
      if (!Number.isSafeInteger(old.credits) || old.credits < 0) throw new Error("Invalid generation quota document.");
      if (old.credits + requestCredits > dailyCredits) return;
      return { credits: old.credits + requestCredits };
    });
    return reserve !== undefined;
  }
}
