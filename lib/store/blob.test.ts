import { describe, expect, it } from "vitest";
import { caseSeeds } from "../../data/cases/v2";
import { BlobCaseStore, type BlobDocuments } from "./blob";

function memoryBlob(): BlobDocuments {
  let version = 0;
  const entries = new Map<string, { data: unknown; etag: string }>();
  return {
    async read<T>(path: string) {
      return structuredClone(entries.get(path) ?? null) as { etag: string; data: T } | null;
    },
    async write(path, data, etag) {
      if ((entries.get(path)?.etag ?? null) !== etag) return false;
      entries.set(path, { data: structuredClone(data), etag: String(++version) });
      return true;
    },
  };
}

describe("private Blob-backed case library", () => {
  it("uses reviewed seed cases when the Blob library is empty or unreadable and fails closed for generation", async () => {
    const docs = memoryBlob();
    const failing: BlobDocuments = { ...docs, async read() { throw new Error("offline"); } };
    const unavailable = new BlobCaseStore(failing);
    const empty = new BlobCaseStore(docs);
    expect(await empty.list()).toHaveLength(caseSeeds.length);
    expect(await unavailable.list()).toEqual(await empty.list());
    await expect(unavailable.listForGeneration()).rejects.toThrow("offline");
  });

  it("keeps one copy of a case across concurrent writes and new store instances", async () => {
    const docs = memoryBlob();
    const stores = [new BlobCaseStore(docs, []), new BlobCaseStore(docs, [])];
    const [entry] = caseSeeds;
    const results = await Promise.all(stores.map((store, i) => store.putIfNew({ ...entry, id: `variant-${i}` })));
    expect(results.filter(Boolean)).toHaveLength(1);
    expect(await new BlobCaseStore(docs, []).list()).toHaveLength(1);
  });

  it("lists and retrieves a new publication alongside the committed fallback", async () => {
    const docs = memoryBlob();
    const [source, ...seed] = caseSeeds;
    const reader = new BlobCaseStore(docs, seed);
    expect(await reader.get(source.id)).toBeUndefined();
    await new BlobCaseStore(docs, seed).put(source);
    expect(await reader.get(source.id)).toEqual(source);
    expect(await reader.list()).toHaveLength(caseSeeds.length);
  });

  it("keeps the first recorded attempt and scopes it by player across instances", async () => {
    const docs = memoryBlob();
    const firstStore = new BlobCaseStore(docs);
    const secondStore = new BlobCaseStore(docs);
    const attempt = { caseId: caseSeeds[0].id, correct: false, completedAt: "2026-12-12T13:00:00Z" };
    expect(await firstStore.markPlayed("guest-a", attempt)).toEqual([attempt]);
    expect(await secondStore.markPlayed("guest-a", { ...attempt, correct: true })).toEqual([attempt]);
    expect(await secondStore.played("guest-b")).toEqual([]);
  });

  it("atomically caps daily reservations across concurrent invocations", async () => {
    const docs = memoryBlob();
    const stores = Array.from({ length: 4 }, () => new BlobCaseStore(docs));
    const day = new Date("2026-12-12");
    const later = new Date("2026-12-13");
    const claims = await Promise.all(stores.map((store) => store.reserveGenerationCredits(day, 200, 400)));
    expect(claims.filter(Boolean)).toHaveLength(2);
    expect(await stores[0].reserveGenerationCredits(day, 200, 400)).toBe(false);
    expect(await stores[0].reserveGenerationCredits(later, 200, 400)).toBe(true);
  });
});
