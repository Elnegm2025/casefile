import { readFile, readdir, writeFile } from "node:fs/promises";
import type { Difficulty, Interest, Mechanic } from "../lib/contracts/index";
import { caseFingerprint, validateProposal, type Source } from "../lib/pipeline/evidence";
import reviews from "../data/cases/seed-reviews.json";

type ReviewPost = [platformId: string, timestamp: number, context: string, observation: string, connection: string, options?: { incidental?: boolean; hideFrame?: boolean; sealFrame?: boolean; calendarClue?: string }];
type Review = {
  id: string; title: string; briefing: string; question: string; mechanic: Mechanic;
  interests: Interest[]; difficulty: Difficulty; answer: string; distractors: string[];
  hints: string[]; notes: string; aliases?: string[]; posts: ReviewPost[];
};

async function buildSeeds() {
  const snapshots = (await readdir(".oriane")).filter((file) => /^review-.*\.json$/.test(file));
  const sources = (await Promise.all(snapshots.map(async (file) =>
    (JSON.parse(await readFile(`.oriane/${file}`, "utf8")) as { results: Source[] }).results))).flat();
  const byPlatform = new Map(sources.map((row) => [row.platformId, row]));
  const cases = (reviews as Review[]).map((review) => {
    const { posts, ...fields } = review;
    const rows = posts.map(([id]) => {
      const row = byPlatform.get(id);
      if (!row) throw new Error(`No review snapshot for ${id}`);
      return row;
    });
    const chronology = [...rows].sort((a, b) => Date.parse(a.publishedAt) - Date.parse(b.publishedAt));
    const entry = validateProposal({
      ...fields,
      releaseDate: "2026-12-12",
      theme: { palette: { light: "#c5b696", dark: "#333137" }, poster: null },
      ...(fields.mechanic === "time-warp" && { answerOrder: chronology.map(({ id }) => id) }),
      annotations: posts.map(([, timestamp, primaryContext, observation, connectionToAnswer, options], index) => ({
        orianeId: rows[index].id, primaryContext, clue: [observation, options?.calendarClue].filter(Boolean).join(" "),
        connectionToAnswer, role: options?.incidental ? "incidental" : "primary",
        excerpt: { kind: "visual", excerpt: observation, timestampSeconds: timestamp },
        ...(options?.hideFrame ? {} : { previewAt: timestamp }),
      })),
    }, rows);
    return { ...entry, evidence: entry.evidence.map((item, index) => posts[index][5]?.sealFrame
      ? { ...item, revealStage: { ...item.revealStage, thumbnailUrl: "reveal" as const } } : item) };
  });
  if (new Set(cases.map(caseFingerprint)).size !== cases.length || new Set(cases.map(({ id }) => id)).size !== cases.length) {
    throw new Error("Duplicate seed case.");
  }
  await writeFile("data/cases/seed-v2.ts", 'import type { CaseV2 } from "../../lib/contracts/index";\n\n' +
    "export const reviewedSeeds: readonly CaseV2[] = " + JSON.stringify(cases, null, 2) + ";\n");
  console.log(`Published ${cases.length} reviewed V2 seeds.`);
}

buildSeeds().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "Seed build failed.");
  process.exitCode = 1;
});
