import { difficulties, type PlayerProfile } from "../contracts/index";
import type { CaseSummary } from "@/lib/game/investigation";

export function recommend<T extends Pick<CaseSummary, "id" | "interests" | "difficulty" | "mechanic" | "releaseDate">>(
  cases: readonly T[], profile: PlayerProfile | null, completedIds: readonly string[] = [],
): T[] {
  const completed = new Set(completedIds);
  const score = (entry: T) => profile
    ? entry.interests.filter((tag) => profile.interests.includes(tag)).length * 5
      + Number(profile.preferredMechanics.includes(entry.mechanic)) * 4
      + (2 - Math.abs(difficulties.indexOf(profile.difficulty) - difficulties.indexOf(entry.difficulty))) * 3
    : 0;
  return [...cases].sort((a, b) => Number(completed.has(a.id)) - Number(completed.has(b.id)) ||
    score(b) - score(a) || b.releaseDate.localeCompare(a.releaseDate) || a.id.localeCompare(b.id));
}
