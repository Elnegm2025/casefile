import { describe, expect, it, vi } from "vitest";
import { caseSeeds } from "../../data/cases/v2";
import { starterChallenges } from "../../data/missions/academy";
import { sourceIds } from "../../data/missions/starter";
import { validateDeduction } from "./deduction";
import { flagshipMissionId, getMission, getMissionBrief, getWarmSearch, lensLessonMissionId } from "./index";

vi.mock("server-only", () => ({}));

const relevant = [sourceIds.taxi, sourceIds.corridor];
const decoy = "cnt_2eb0e7e622cf4b31a41f91955951";
const submit = (theory: string, evidenceIds: string[], observation = "The bridge was built at 1/18 scale") =>
  validateDeduction(flagshipMissionId, { theory, evidenceIds, observation });

describe("mission verification", () => {
  it("uses reviewed cases for lessons 1, 2 and 4 and projects only the client briefing", () => {
    for (const lesson of [starterChallenges.observation, starterChallenges.connections, starterChallenges.signalVsNoise]) {
      expect(caseSeeds.some(({ id }) => id === lesson.challenge.id)).toBe(true);
    }
    const brief = getMissionBrief(flagshipMissionId)!;
    expect(brief.actions).toHaveLength(3);
    expect(brief.actions[0]).toEqual({ id: "scan-effects", label: "Search the effects credits" });
    expect(brief).not.toHaveProperty("acceptedAnswer");
    expect(brief).not.toHaveProperty("supportingEvidenceByOrianeId");
    for (const action of getMission(flagshipMissionId)!.actions) {
      expect(getWarmSearch(action)?.results.length).toBeGreaterThan(1);
    }
  });

  it("awards full mastery for a correct theory grounded in two distinct sources and a clue", () => {
    expect(submit("Scale models!", relevant)).toMatchObject({
      outcome: "full", evidenceVerdicts: relevant.map((orianeId) => ({ orianeId, status: "supporting" })),
      feedback: expect.stringContaining("legislation"),
      skillAwards: [{ skill: "deduction", points: 3 }, { skill: "verification", points: 2 }],
    });
    expect(submit("miniatures", [sourceIds.taxi, sourceIds.bbc], "BBC shows a model spacecraft")?.outcome).toBe("full");
  });

  it.each(["Filming physical scale models", "FILMING PHYSICAL SCALE-MODELS!", "Filming a physical scale model"])(
    "accepts the canonical technique without requiring the parenthetical label: %s",
    (theory) => expect(submit(theory, relevant)?.outcome).toBe("full"),
  );

  it("accepts the displayed archive title only for the lesson that asks which clip is relevant", () => {
    const title = "1990: Building Dioramas and Models | Techno | BBC Archive";
    const observation = "The Red Dwarf airlock uses kit parts";
    expect(validateDeduction(lensLessonMissionId, { theory: title, evidenceIds: [sourceIds.bbc], observation })?.outcome).toBe("full");
    expect(submit(title, [sourceIds.taxi, sourceIds.bbc], observation)?.outcome).toBe("wrong-with-relevant-evidence");
  });

  it("does not award mastery for a correct theory with wrong evidence, duplicate IDs, or a generic observation", () => {
    expect(submit("Miniature effects", [decoy, "cnt_fabricated"])).toMatchObject({
      outcome: "partial-no-evidence", skillAwards: [],
      evidenceVerdicts: [{ status: "irrelevant" }, { status: "unverified" }],
    });
    expect(submit("scale models", [sourceIds.taxi, sourceIds.taxi])?.outcome).toBe("partial-no-evidence");
    expect(submit("scale models", relevant, "Looks very similar")?.outcome).toBe("partial-no-evidence");
  });

  it("separates a wrong theory with a relevant clue from an unsupported guess", () => {
    expect(submit("CGI", [sourceIds.corridor])).toMatchObject({ outcome: "wrong-with-relevant-evidence", skillAwards: [], feedback: expect.stringContaining("ladders") });
    expect(submit("CGI", [decoy])?.outcome).toBe("wrong");
    expect(submit("scale models", ["https://example.com"])).toBeUndefined();
  });

  it("completes the Lens lesson only with the independent archive source and a specific clue", () => {
    expect(validateDeduction(lensLessonMissionId, {
      theory: "BBC Archive", evidenceIds: [sourceIds.bbc], observation: "The Red Dwarf airlock uses kit parts",
    })).toMatchObject({ outcome: "full", skillAwards: [{ skill: "discovery", points: 2 }] });
  });

  it("recognizes the science-series model detail without requiring a memorized phrase", () => {
    expect(validateDeduction(lensLessonMissionId, {
      theory: "BBC Archive", evidenceIds: [sourceIds.bbc], observation: "The presenter shows a model made for a science series.",
    })?.outcome).toBe("full");
  });

  it("keeps a positive clue when a different detail is negated", () => {
    expect(validateDeduction(lensLessonMissionId, {
      theory: "BBC Archive", evidenceIds: [sourceIds.bbc], observation: "The model spacecraft is not a full-size set.",
    })?.outcome).toBe("full");
  });

  it.each([
    "The clip shows CGI models built for a science fiction series.",
    "The science fiction series used computer-generated models.",
    "The model spacecraft is digital.",
  ])("does not credit a digital build as a physical model: %s", (observation) => {
    expect(validateDeduction(lensLessonMissionId, {
      theory: "BBC Archive", evidenceIds: [sourceIds.bbc], observation,
    })?.outcome).toBe("partial-no-evidence");
  });

  it.each([
    "The model spacecraft is not CGI.",
    "The crew built a model spacecraft instead of using CGI.",
    "The crew built a model spacecraft rather than using computer-generated effects.",
    "The crew built a model spacecraft without CGI.",
    "The crew built a model spacecraft with no digital effects.",
  ])("credits a physical model explicitly contrasted with digital effects: %s", (observation) => {
    expect(validateDeduction(lensLessonMissionId, {
      theory: "BBC Archive", evidenceIds: [sourceIds.bbc], observation,
    })?.outcome).toBe("full");
  });

  it.each(["0:21.44", "21.44"])("keeps %s inside its observation clause", (cue) => {
    expect(submit("scale models", relevant, `The bridge at ${cue} is held in sections.`)?.outcome).toBe("full");
    expect(submit("scale models", relevant, `The model bridge at ${cue}? No.`)?.outcome).toBe("partial-no-evidence");
  });

  it("accepts a clue written as a field note with a colon", () => {
    expect(submit("scale models", relevant, "Bridge: held in sections")?.outcome).toBe("full");
  });

  it("rejects a question even when a colon separates the clue from the question mark", () => {
    expect(validateDeduction(lensLessonMissionId, {
      theory: "BBC Archive", evidenceIds: [sourceIds.bbc], observation: "The model spacecraft: physical or digital?",
    })?.outcome).toBe("partial-no-evidence");
  });

  it.each([
    "There were no kit parts.",
    "The model didn't use kit parts.",
    "The model had kit parts? No.",
    "No kit parts were used, but the clip was popular.",
    "Kit parts were not used.",
    "The model spacecraft wasn't shown.",
    "The model spacecraft isn’t visible.",
    "The kit parts weren't present.",
    "The kit parts aren’t shown.",
    "The kit parts didn't appear.",
    "The kit parts never appeared.",
    "They didn’t show the model spacecraft.",
  ])("does not treat a denied or questioned clue as proof: %s", (observation) => {
    expect(validateDeduction(lensLessonMissionId, {
      theory: "BBC Archive", evidenceIds: [sourceIds.bbc], observation,
    })?.outcome).toBe("partial-no-evidence");
  });
});
