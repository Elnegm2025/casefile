import { createHash } from "node:crypto";
import type { LensSearchMode, Mission } from "../contracts/index";

export type LensQuery = { query: string; mode: LensSearchMode };
export const digest = (value: string) => createHash("sha256").update(value).digest("hex");
export const cacheKey = ({ query, mode }: LensQuery) => digest(`lens-v1:${mode}:${query}`);

export function normalizeQuery(value: string) {
  return value.normalize("NFKC").trim().replace(/ +/g, " ").toLowerCase();
}

export function resolveQuery(input: unknown, getMission: (id: string) => Mission | undefined): LensQuery | undefined {
  if (!input || typeof input !== "object" || Array.isArray(input) ||
      !("missionId" in input) || typeof input.missionId !== "string" || input.missionId.length > 80) return;
  const mission = getMission(input.missionId);
  if (!mission) return;
  if ("actionId" in input) {
    if (Object.keys(input).length !== 2 || typeof input.actionId !== "string") return;
    const action = mission.actions.find(({ id }) => id === input.actionId);
    if (action) return { query: normalizeQuery(action.query), mode: action.mode };
    return;
  }
  if (Object.keys(input).length !== 3 || !("query" in input) || typeof input.query !== "string" ||
      input.query.length > 120 || !("mode" in input) || (input.mode !== "text" && input.mode !== "visual") ||
      !/^[\p{L}\p{M}\p{N} .,'’&-]+$/u.test(input.query)) return;
  const query = normalizeQuery(input.query);
  if (query.length >= 3 && query.length <= 120 && /[\p{L}\p{N}]/u.test(query)) return { query, mode: input.mode };
}
