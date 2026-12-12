import { describe, expect, it } from "vitest";
import { lessonState, starterChapter } from "../academy/chapter";
import { academyBadges, applyLessonAttempt, initialAcademy, masteryFrom } from "./progress";

const now = "2026-12-12T12:00:00.000Z";

describe("Academy progress", () => {
  it("unlocks collectible badges at lesson and chapter milestones", () => {
    expect(academyBadges([])).toEqual([]);
    expect(academyBadges(["observation", "connections"])).toEqual(["First Field Note"]);
    expect(academyBadges(starterChapter.lessons.map(({ id }) => id))).toEqual([
      "First Field Note", "Trail Finder", "Field Training Graduate",
    ]);
  });
  it("locks out attempts on later nodes and unlocks the next node only after completion", () => {
    expect(applyLessonAttempt(initialAcademy, "final", true, "Done", "full", now)).toBe(initialAcademy);
    const failure = applyLessonAttempt(initialAcademy, "observation", false, "Observe the bag", "exercise", now);
    expect(lessonState(starterChapter, failure.completed, "connections")).toBe("locked");
    expect(failure.mistakes[0]?.feedback).toBe("Observe the bag");
    const success = applyLessonAttempt(failure, "observation", true, "Done", "exercise", now);
    expect(lessonState(starterChapter, success.completed, "connections")).toBe("current");
    expect(success.mistakes).toEqual([]);
    expect(success.awards["lesson:observation:2"]?.awards).toEqual([{ skill: "observation", points: 20 }]);
    expect(applyLessonAttempt(success, "observation", true, "Done", "exercise", now)).toBe(success);
  });

  it("grants only new points from better attempts and resets the daily tally on a new date", () => {
    const state = { ...initialAcademy, completed: ["observation", "connections"] };
    const attempt = (progress: typeof state | ReturnType<typeof applyLessonAttempt>, points: number, solved = false) =>
      applyLessonAttempt(progress, "lens", solved, "Check the connection", "wrong-with-relevant-evidence", now, [{ skill: "discovery", points }]);
    const first = attempt(state, 6);
    const second = attempt(first, 6);
    expect(Object.keys(second.awards)).toEqual(["lesson:lens:1"]);
    const solved = attempt(second, 10, true);
    expect(solved.awards["lesson:lens:3"]?.awards).toEqual([{ skill: "discovery", points: 14 }]);
    expect(masteryFrom(solved, "2026-12-12").dailyGoal.earnedPoints).toBe(20);
    expect(masteryFrom(solved, "2026-12-13")).toMatchObject({
      dailyGoal: { earnedPoints: 0 }, skills: { discovery: { points: 20, level: 1 } },
    });
  });
});
