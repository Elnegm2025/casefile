import "server-only";
import { Oriane, type FullContent, type SearchBody } from "../oriane/client";
import { toEvidenceCard } from "./evidence";
import type { LensQuery } from "./query";

export const searchRows = 4;
export const requestBudget = 58; // 4 basic rows + 1 full row + 1 text asset at verified prices.

export async function searchOriane({ query, mode }: LensQuery, rows = searchRows, budget = requestBudget) {
  const client = new Oriane(budget, AbortSignal.timeout(40000));
  const filters: NonNullable<SearchBody["filters"]> = {
    format: { includes: ["video"], operator: "and" },
    platform: { includes: ["youtube"], operator: "and" },
  };
  if (mode === "text") {
    filters.caption = { includesExactly: { values: [query], operator: "or" }, operator: "and" };
  } else {
    filters.visualSimilarity = { includes: { values: [{ assetId: await client.textAsset(query) }], operator: "or" }, operator: "and" };
  }
  const discovery = await client.search({ operator: "and", filters }, rows, "basic",
    mode === "visual" ? "visualSimilarity:desc" : "viewsCount:desc");
  const sourceIds = new Set<string>(), postIds = new Set<string>();
  const cards = discovery.data.results.flatMap((row) => {
    const card = toEvidenceCard(row);
    if (!card) return [];
    const post = `${card.platform}:${card.platformId}`;
    if (postIds.has(post) || sourceIds.has(card.orianeId)) return [];
    postIds.add(post);
    sourceIds.add(card.orianeId);
    return [card];
  });
  if (cards[0]) {
    const id = cards[0].orianeId;
    const rich = await client.search({ operator: "and", filters: { id: { includes: [id], operator: "and" } } },
      1, "full", "publishedAt:desc");
    const row = rich.data.results.find((row) => row.id === id);
    const enriched = row && toEvidenceCard(row as FullContent);
    if (enriched?.platform === cards[0].platform && enriched.platformId === cards[0].platformId) cards[0] = enriched;
  }
  const { reportedCredits, reservedCredits } = client.totalUsage;
  return reportedCredits === null
    ? { results: cards, creditsCharged: reservedCredits, creditsEstimated: true }
    : { results: cards, creditsCharged: reportedCredits };
}
