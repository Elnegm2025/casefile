import type { AcademyNodeState, Chapter, Lesson, Skill } from "../contracts/index";

const entries = [
  ["observation", "Observation", "Describe what you see before deciding what it means.", "observation"],
  ["connections", "Connections", "Find a specific detail that two independent sources share.", "connections"],
  ["lens", "Oriane Detective Lens", "Follow a lead and find a relevant social video with the Lens.", "discovery"],
  ["signal", "Signal vs. Noise", "Distinguish useful evidence from a convincing distraction.", "verification"],
  ["final", "Final investigation", "Use the Lens to build and defend a theory with verified evidence.", "deduction"],
] as const satisfies readonly (readonly [string, string, string, Skill])[];

export const starterChapter: Chapter = {
  id: "field-training",
  title: "Field Training",
  theme: { palette: { light: "#f8b7ad", dark: "#842b48" }, poster: null },
  lessons: entries.map(([id, title, objective, skill], index): Lesson => ({
    id, title, objective, skill,
    challenge: id === "lens" || id === "final" ? { kind: "mission", id: "flagship" } : { kind: "exercise", id },
    completionCondition: id === "lens" ? { kind: "discover-evidence", minimumRelevantSources: 1 }
      : id === "final" ? { kind: "full-deduction" } : { kind: "correct-answer" },
    reward: { skill, points: id === "final" ? 40 : 20 },
    unlocks: entries[index + 1] ? [entries[index + 1][0]] : [],
  })),
};

export const starterExercises: Readonly<Partial<Record<string, {
  prompt: string; choices: readonly string[]; correct: number; explanation: string;
}>>> = {
  observation: {
    prompt: "Which field note describes a visible detail without guessing?",
    choices: ["The rider is running late.", "A red bag hangs from the handlebars.", "The bike was stolen."],
    correct: 1,
    explanation: "The bag and its position are observable. Motive, timing and ownership would need independent evidence.",
  },
  connections: {
    prompt: "Two clips show the same striped canopy from different angles. Which detail best connects their locations?",
    choices: ["Both clips have background music.", "Both were posted on a Tuesday.", "The same street number is visible beside the canopy."],
    correct: 2,
    explanation: "A matching street number paired with the canopy is more specific than a common soundtrack or upload day.",
  },
  signal: {
    prompt: "Which source helps prove that a public bridge opens for passing boats?",
    choices: ["A continuous shot of the deck lifting as a boat passes through.", "A popular clip tagged with the city name.", "A close-up of a sign beside an unrelated crossing."],
    correct: 0,
    explanation: "The continuous shot shows the relevant event. Popularity, tags and nearby details cannot verify how the bridge works.",
  },
};

export function lessonState(chapter: Chapter, completed: readonly string[], lessonId: string): AcademyNodeState {
  if (completed.includes(lessonId)) return "completed";
  const accessible = chapter.lessons[0]?.id === lessonId ||
    chapter.lessons.some(({ id, unlocks }) => completed.includes(id) && unlocks.includes(lessonId));
  return accessible ? "current" : "locked";
}
