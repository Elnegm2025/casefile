import { existsSync } from "node:fs";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { compileCase, dedupe, type Candidate, type CaseDraft } from "../lib/compile-case";
import { Oriane, type SearchBody, type Projection } from "../lib/oriane/client";
import type { Case } from "../lib/contracts";

type Snapshot = { requestId?: string; results: Candidate[] };
const dir = ".oriane";
const cache = "data/cases/index.json";
const [action, name, input, rawLimit, rawBudget] = process.argv.slice(2);

async function main() {
  const names = name?.split(",") ?? [];
  if (!names.length || (action !== "publish" && names.length !== 1) || names.some((part) => !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(part))) throw new Error(
    "Use cases text|visual|ids <snapshot-name> <phrase, description or comma-separated platform IDs> [limit] [budget], or cases publish <snapshot-names> <draft.json>.",
  );
  const snapshotPath = `${dir}/${name}.json`;
  if (action === "publish") {
    if (!input) throw new Error("Provide a reviewed draft file.");
    const draft = JSON.parse(await readFile(input, "utf8")) as CaseDraft;
    const snapshots: Snapshot[] = await Promise.all(names.map(async (name) => {
      const local = `${dir}/${name}.json`;
      const path = existsSync(local) ? local : `data/oriane-cache/archive/${name}.json`;
      return JSON.parse(await readFile(path, "utf8")) as Snapshot;
    }));
    if (snapshots.some((snapshot) => !snapshot.requestId || !Array.isArray(snapshot.results))) throw new Error("Missing Oriane discovery snapshot.");
    const item = compileCase(draft, snapshots.flatMap((snapshot) => snapshot.results));
    const cases = (JSON.parse(await readFile(cache, "utf8")) as Case[]).filter((entry) => entry.id !== draft.id);
    if (cases.some((entry) => entry.releaseDate === item.releaseDate)) throw new Error("A case already exists for that date.");
    cases.push(item);
    const pending = `${dir}/index.pending.json`;
    await writeFile(pending, JSON.stringify(cases.sort((a, b) => a.releaseDate.localeCompare(b.releaseDate)), null, 2) + "\n");
    await rename(pending, cache);
    console.log(`Published ${item.id} from Oriane request(s) ${snapshots.map((snapshot) => snapshot.requestId).join(", ")}. Now ${cases.length} cached case(s).`);
    return;
  }
  if (!input?.trim() || !["text", "visual", "ids"].includes(action)) throw new Error("Missing discovery method or query.");
  if (existsSync(snapshotPath)) throw new Error("Choose a new snapshot name; the existing discovery will not be overwritten.");
  if (existsSync(".env.local")) process.loadEnvFile(".env.local");
  const limit = rawLimit === undefined ? 12 : Number(rawLimit);
  const client = new Oriane(rawBudget === undefined ? 60 : Number(rawBudget));
  const filters: NonNullable<SearchBody["filters"]> = { format: { includes: ["video"], operator: "and" }, platform: { includes: ["youtube"], operator: "and" } };
  let sort = "viewsCount:desc";
  let projection: Projection = "basic";
  if (action === "visual") {
    const assetId = await client.textAsset(input);
    filters.visualSimilarity = { includes: { values: [{ assetId }], operator: "or" }, operator: "and" };
    sort = "visualSimilarity:desc";
  } else if (action === "ids") {
    const values = input.split(",");
    if (values.some((id) => !/^(?:[\w-]{11}|\d{15,24})$/.test(id)) || values.length > limit) throw new Error("Provide one YouTube or TikTok ID per requested row.");
    delete filters.platform;
    filters.platformId = { includes: values.map((platformId) => ({ platform: platformId.length === 11 ? "youtube" : "tiktok", platformId })), operator: "and" };
    projection = "full";
  } else {
    filters.caption = { includesExactly: { values: [input], operator: "or" }, operator: "and" };
  }
  const result = await client.search({ operator: "and", filters }, limit, projection, sort);
  const rows = dedupe(result.data.results.map(({ id, platform, platformId, platformType, profileHandle, title, caption, thumbnailMediaUrl, publishedAt, viewsCount, format, media }) =>
    ({ id, platform, platformId, platformType, profileHandle, title, caption, thumbnailMediaUrl, publishedAt, viewsCount, format, media: media.map((row) => {
      const { type, duration, caption } = row;
      return { type, duration, caption, ...("frames" in row ? { frames: row.frames } : {}),
        ...("transcript" in row ? { transcript: row.transcript, onScreenText: row.onScreenText } : {}),
        ...("transcriptChunks" in row ? { transcriptChunks: row.transcriptChunks } : {}) };
    }) })));
  const snapshot: Snapshot = { requestId: result.metadata?.requestId, results: rows };
  await mkdir(dir, { recursive: true });
  await writeFile(snapshotPath, JSON.stringify(snapshot, null, 2) + "\n", { flag: "wx" });
  console.log(`Saved ${rows.length} candidates to ${snapshotPath}. Reported credits this run: ${client.searchUsage.reportedCredits ?? "not reported"}.`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "Case pipeline failed.");
  process.exitCode = 1;
});
