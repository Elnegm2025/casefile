import { difficulties, type CaseStore, type CaseV2, type RecommendationInput } from "../contracts/index";
import { caseFingerprint } from "./evidence";

export function recommendFromCache({ profile, progress, cases }: RecommendationInput): readonly CaseV2[] {
  const played = new Set(progress.completedCases.map(({ caseId }) => caseId));
  const fingerprints = new Set(cases.filter(({ id }) => played.has(id)).map(caseFingerprint));
  const score = (entry: CaseV2) => {
    if (!profile) return 0;
    const interests = entry.interests.filter((interest) => profile.interests.includes(interest)).length;
    const difficultyGap = Math.abs(difficulties.indexOf(entry.difficulty) - difficulties.indexOf(profile.difficulty));
    return 4 * interests + 2 * Number(profile.preferredMechanics.includes(entry.mechanic)) - 2 * difficultyGap;
  };
  return [...cases].sort((a, b) => score(b) - score(a) || b.releaseDate.localeCompare(a.releaseDate) ||
    a.id.localeCompare(b.id)).filter((entry) => {
    const key = caseFingerprint(entry);
    if (played.has(entry.id) || fingerprints.has(key)) return false;
    fingerprints.add(key);
    return true;
  });
}

export async function recommendFromStore(store: CaseStore, input: Omit<RecommendationInput, "cases">) {
  const cases = recommendFromCache({ ...input, cases: await store.list() });
  return cases.length ? { state: "ready" as const, cases } : { state: "unavailable" as const, cases };
}
