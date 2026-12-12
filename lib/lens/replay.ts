import { readRecording, writeRecording } from "../oriane/cache";
import { cacheKey, type LensQuery } from "./query";
import type { CachedSearch } from "./store";

export type LensRecording = CachedSearch & { creditsCharged: number | null; creditsEstimated?: boolean };

export async function replayLens(input: LensQuery): Promise<CachedSearch | undefined> {
  const entry = await readRecording<LensRecording>("lens", cacheKey(input));
  if (!entry) return;
  const { query, mode, cachedAt, results } = entry;
  return { query, mode, cachedAt, results };
}

export const recordLens = (entry: LensRecording) => writeRecording("lens", cacheKey(entry), entry);
