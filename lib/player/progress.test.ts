import { expect, it } from "vitest";
import { earnedXp, progressFrom } from "./progress";

it("counts XP, accuracy, achievements and consecutive UTC days", () => {
  const result = progressFrom([
    { caseId: "one", correct: true, completedAt: "2026-12-10T23:45:00Z", xp: earnedXp(true, 0) },
    { caseId: "two", correct: false, completedAt: "2026-12-11T00:01:00Z", xp: earnedXp(false, 0) },
    { caseId: "three", correct: true, completedAt: "2026-12-12T22:00:00Z", xp: earnedXp(true, 1) },
  ], new Date("2026-12-13T00:02:00Z"));
  expect(result).toMatchObject({ xp: 245, level: 2, correctRate: 2 / 3, streak: 3 });
  expect(result.achievements).toContain("Three-day trail");
});
