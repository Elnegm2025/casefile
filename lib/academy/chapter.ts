import type { AcademyNodeState, Chapter, Lesson, Skill } from "../contracts/index";
import { starterChallenges } from "../../data/missions/academy";

const entries = [
  ["observation", "Observation", "observation", "observation"],
  ["connections", "Connections", "connections", "connections"],
  ["lens", "Oriane Detective Lens", "lens", "discovery"],
  ["signal", "Signal vs. Noise", "signalVsNoise", "verification"],
  ["final", "Final investigation", "final", "deduction"],
] as const satisfies readonly (readonly [string, string, keyof typeof starterChallenges, Skill])[];

export const starterChapter: Chapter = {
  id: "field-training",
  title: "Field Training",
  theme: { palette: { light: "#f8b7ad", dark: "#842b48" }, poster: null },
  lessons: entries.map(([id, title, key, skill], index): Lesson => ({
    id, title, skill, ...starterChallenges[key],
    reward: { skill, points: id === "final" ? 40 : 20 },
    unlocks: entries[index + 1] ? [entries[index + 1][0]] : [],
  })),
};

export function lessonState(chapter: Chapter, completed: readonly string[], lessonId: string): AcademyNodeState {
  if (completed.includes(lessonId)) return "completed";
  const accessible = chapter.lessons[0]?.id === lessonId ||
    chapter.lessons.some(({ id, unlocks }) => completed.includes(id) && unlocks.includes(lessonId));
  return accessible ? "current" : "locked";
}
