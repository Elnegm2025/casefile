import type { Lesson } from "../../lib/contracts/academy";
import { flagshipMissionId, lensLessonMissionId } from "./ids";

export const starterChallenges = {
  observation: {
    challenge: { kind: "case", id: "rails-at-an-angle" },
    objective: "Inspect the selected frames for a vehicle on rails that follows the slope.",
    completionCondition: { kind: "correct-answer" },
  },
  connections: {
    challenge: { kind: "case", id: "the-invisible-frame" },
    objective: "Connect three sources through what the makers do to physical objects between frames.",
    completionCondition: { kind: "correct-answer" },
  },
  lens: {
    challenge: { kind: "mission", id: lensLessonMissionId },
    objective: "Run visual search and verify an independent source using a caption, transcript, or frame.",
    completionCondition: { kind: "discover-evidence", minimumRelevantSources: 1 },
  },
  signalVsNoise: {
    challenge: { kind: "case", id: "the-third-board" },
    objective: "Separate a skate video game from real skating by checking for the HUD and camera geometry.",
    completionCondition: { kind: "correct-answer" },
  },
  final: {
    challenge: { kind: "mission", id: flagshipMissionId },
    objective: "Find and connect two independent examples before submitting a theory about screen illusions.",
    completionCondition: { kind: "full-deduction" },
  },
} as const satisfies Record<string, Pick<Lesson, "challenge" | "objective" | "completionCondition">>;
