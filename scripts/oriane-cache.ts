import { list } from "@vercel/blob";
import { existsSync } from "node:fs";
import { resolve, relative, isAbsolute } from "node:path";
import { warmSearches } from "../data/missions/starter";
import { getMission, getWarmSearch, lensLessonMissionId } from "../lib/missions";
import { cacheKey, resolveQuery } from "../lib/lens/query";
import { recordLens, replayLens, type LensRecording } from "../lib/lens/replay";
import { lensCachePrefix, LensStore, type CachedSearch } from "../lib/lens/store";
import { searchOriane } from "../lib/lens/upstream";
import { listRecordings, orianeMode, readRecording, type RawRecording } from "../lib/oriane/cache";
import { privateBlobDocuments } from "../lib/store/blob";

async function main([command, query]: string[]) {
  if (command === "list") {
    for (const entry of warmSearches) {
      console.log(`warm ${entry.mode} · ${entry.query} · ${entry.cachedAt} · ${entry.results.length} results`);
    }
    for (const key of await listRecordings("lens")) {
      const entry = await readRecording<LensRecording>("lens", key);
      if (entry) console.log(`lens ${entry.mode} · ${entry.query} · ${entry.cachedAt} · ${entry.results.length} results · ${entry.creditsCharged ?? "unknown"} original credits`);
    }
    for (const key of await listRecordings("requests")) {
      const entry = await readRecording<RawRecording<unknown>>("requests", key);
      if (entry) console.log(`request ${key} · ${entry.path} · ${entry.fetchedAt} · ${entry.creditsCharged ?? "unknown"} original credits`);
    }
    return;
  }
  if (existsSync(".env.local")) process.loadEnvFile(".env.local");
  if (command === "record") {
    const input = resolveQuery({ missionId: lensLessonMissionId, mode: "text", query }, getMission);
    if (!input) throw new Error('Usage: npm run oriane:record -- "<3–120 character text query>"');
    const documents = privateBlobDocuments();
    const prior = getWarmSearch(input) ?? await replayLens(input) ?? (documents
      ? await new LensStore(documents, { visitor: 0, global: 0 }).cache(cacheKey(input), new Date(), true)
      : undefined);
    if (prior) {
      console.log(`Replay: ${prior.query} · ${prior.results.length} results · 0 credits`);
      return;
    }
    process.env.CASEFILE_ORIANE_MODE = "record";
    if (orianeMode() !== "record") throw new Error("Recording requires a local process.");
    const result = await searchOriane(input, 1, 50);
    await recordLens({ ...input, ...result, cachedAt: new Date().toISOString() });
    console.log(`Saved: ${input.query} · ${result.results.length} results · ${result.creditsCharged} ${result.creditsEstimated ? "estimated" : "reported"} credits`);
    return;
  }
  if (command === "export-blob") {
    const token = process.env.BLOB_READ_WRITE_TOKEN;
    const documents = privateBlobDocuments(token);
    if (!token || !documents) throw new Error("A private Blob token is required for cache export.");
    const target = process.env.CASEFILE_ORIANE_CACHE_DIR;
    const fromRepo = target && relative(process.cwd(), resolve(target));
    if (!fromRepo || !(fromRepo === ".." || fromRepo.startsWith("../") || isAbsolute(fromRepo))) {
      throw new Error("Set CASEFILE_ORIANE_CACHE_DIR to a private review directory outside the repo.");
    }
    let cursor: string | undefined;
    let saved = 0;
    do {
      const page = await list({ prefix: lensCachePrefix, token, cursor });
      for (const { pathname } of page.blobs) {
        const entry = (await documents.read<CachedSearch>(pathname))?.data;
        if (!entry || !Array.isArray(entry.results) || typeof entry.query !== "string" ||
          !["text", "visual"].includes(entry.mode) || !Number.isFinite(Date.parse(entry.cachedAt)) ||
          pathname !== `${lensCachePrefix}${cacheKey(entry)}.json`) {
          throw new Error("Unexpected Lens cache document; export stopped.");
        }
        const { query, mode, results, cachedAt, originalCreditsCharged, originalCreditsEstimated } = entry;
        await recordLens({ query, mode, results, cachedAt, creditsCharged: originalCreditsCharged ?? null,
          creditsEstimated: originalCreditsEstimated });
        saved++;
      }
      cursor = page.hasMore ? page.cursor : undefined;
    } while (cursor);
    console.log(`Exported ${saved} Lens cache entries; review before committing.`);
    return;
  }
  throw new Error("Choose list, record, or export-blob.");
}

main(process.argv.slice(2)).catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "Oriane cache command failed.");
  process.exitCode = 1;
});
