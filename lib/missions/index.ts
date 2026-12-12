import "server-only";
import { flagshipMission, lensLessonMission, warmSearches } from "../../data/missions/starter";
import type { Mission, MissionBrief } from "../contracts/mission";
import { cacheKey, type LensQuery } from "../lens/query";
import type { CachedSearch } from "../lens/store";

export { flagshipMissionId, lensLessonMissionId } from "../../data/missions/ids";

const missions: ReadonlyMap<string, Mission> = new Map([flagshipMission, lensLessonMission].map((mission) => [mission.id, mission]));
const warm = new Map(warmSearches.map(({ query, mode, cachedAt, results }) => [cacheKey({ query, mode }),
  { query, mode, cachedAt, results } satisfies CachedSearch]));

export function getMission(id: string) {
  return missions.get(id);
}

export function getMissionBrief(id: string): MissionBrief | undefined {
  const mission = getMission(id);
  if (!mission) return;
  const { title, briefing, question, initialEvidence, actions, skill } = mission;
  return { id, title, briefing, question, initialEvidence, skill, actions: actions.map(({ id, label }) => ({ id, label })) };
}

export function getWarmSearch(input: LensQuery) {
  return warm.get(cacheKey(input));
}
