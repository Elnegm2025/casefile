import { randomUUID } from "node:crypto";
import type { LensError, LensEvidenceCard, LensSearchResponse } from "../contracts/lens";
import { OrianeTimeoutError } from "../oriane/client";
import { OrianeRecordLimit, OrianeReplayMiss, type OrianeMode } from "../oriane/cache";
import { cacheKey, type LensQuery } from "./query";
import type { CachedSearch, LensStore } from "./store";

export class LensFailure extends Error {
  constructor(readonly kind: LensError["kind"], message: string) { super(message); }
}

type Dependencies = {
  store: LensStore;
  warm: (input: LensQuery) => CachedSearch | undefined;
  upstream: (input: LensQuery) => Promise<{ results: readonly LensEvidenceCard[]; creditsCharged: number; creditsEstimated?: boolean }>;
  reservation: number;
  liveEnabled: boolean;
  mode?: OrianeMode;
  replay?: (input: LensQuery) => Promise<CachedSearch | undefined>;
  persist?: (entry: CachedSearch & { creditsCharged: number; creditsEstimated?: boolean }) => Promise<void>;
  readOnlyCache?: LensStore;
  now?: () => Date;
};
type Visitor = Parameters<LensStore["remaining"]>[1];

export function createLensService({ store, warm, upstream, reservation, liveEnabled, mode = "live",
  replay, persist, readOnlyCache, now = () => new Date() }: Dependencies) {
  const inFlight = new Map<string, Promise<CachedSearch>>();
  async function cached(entry: CachedSearch, visitor: Visitor, disk = false): Promise<LensSearchResponse> {
    const remainingQuota = liveEnabled ? await store.remaining(now(), visitor).catch(() => 0) : 0;
    const { query, mode, cachedAt, results } = entry;
    return { query, mode, cachedAt, results, source: "cache", creditsCharged: 0, remainingQuota,
      ...(disk ? { replay: true } : {}) };
  }

  return async function search(input: LensQuery, visitor: Visitor): Promise<LensSearchResponse> {
    const key = cacheKey(input);
    const seed = warm(input);
    if (seed) return cached(seed, visitor, mode !== "live");
    let owner: string | undefined;
    try {
      if (mode !== "live") {
        const disk = await replay?.(input);
        if (disk) return cached(disk, visitor, true);
        const shared = await readOnlyCache?.cache(key, now(), true);
        if (shared) return cached(shared, visitor);
        if (mode === "replay") throw new OrianeReplayMiss();
      }
      const prior = await store.cache(key, now());
      if (prior) return cached(prior, visitor);
      if (!liveEnabled) throw new LensFailure("upstream", "Live Lens search is unavailable. Try a curated action.");

      const pending = inFlight.get(key);
      if (pending) return cached(await pending, visitor);
      let complete!: (entry: CachedSearch) => void;
      let fail!: (error: unknown) => void;
      const settled = new Promise<CachedSearch>((resolve, reject) => { complete = resolve; fail = reject; });
      void settled.catch(() => undefined);
      inFlight.set(key, settled);
      try {
        const lease = randomUUID();
        if (!await store.acquire(key, lease, now())) {
          const finished = await store.cache(key, now());
          if (finished) { complete(finished); return cached(finished, visitor); }
          throw new LensFailure("upstream", "This query is already running. Try again in a moment.");
        }
        owner = lease;
        const finished = await store.cache(key, now());
        if (finished) { complete(finished); return cached(finished, visitor); }
        const remainingQuota = await store.reserve(now(), visitor, reservation);
        if (remainingQuota === undefined) throw new LensFailure("quota", "The daily Lens credit limit has been reached.");
        const result = await upstream(input);
        const { results, creditsCharged, creditsEstimated } = result;
        const entry = { ...input, cachedAt: now().toISOString(), results };
        await persist?.({ ...entry, creditsCharged, creditsEstimated });
        const saved = await store.save(key, { ...entry, originalCreditsCharged: creditsCharged,
          originalCreditsEstimated: creditsEstimated }).then(() => true, () => false);
        if (saved) complete(entry);
        else fail(new LensFailure("upstream", "Lens couldn't save these results. Try a curated action."));
        return { ...input, ...result, remainingQuota, source: "live" };
      } catch (error) {
        fail(error);
        throw error;
      } finally {
        inFlight.delete(key);
      }
    } catch (error) {
      if (error instanceof LensFailure) throw error;
      if (error instanceof OrianeReplayMiss) throw new LensFailure("offline", error.message);
      if (error instanceof OrianeRecordLimit) throw new LensFailure("quota", error.message);
      if (error instanceof OrianeTimeoutError) throw new LensFailure("timeout", "Oriane took too long. Try a curated action.");
      throw new LensFailure("upstream", "Lens search is temporarily unavailable. Try a curated action.");
    } finally {
      if (owner) await store.release(key, owner).catch(() => undefined);
    }
  };
}
