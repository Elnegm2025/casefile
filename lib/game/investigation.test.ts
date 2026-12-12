import { describe, expect, it } from "vitest";
import { caseSeeds } from "../../data/cases/v2";
import { StaticCaseStore } from "../store/static";
import { caseSummary, exhibitLabel, investigationForPlay, moveExhibit, resolveDeduction } from "./investigation";

const store = new StaticCaseStore();

describe("V2 investigation", () => {
  it("projects public evidence without the solution, hints, upload data or source links", async () => {
    const entry = await store.get("three-views-of-the-thames");
    if (!entry) throw new Error("Missing Time Warp case");
    const play = investigationForPlay(entry);
    const payload = JSON.stringify(play);
    expect(play.options).toEqual([]);
    expect(payload).not.toContain(entry.answer);
    for (const item of entry.evidence) for (const secret of [item.orianeId, item.publishedAt, item.creator, item.url, item.playbackUrl]) {
      if (secret) expect(payload).not.toContain(secret);
    }
    for (const item of entry.hints) expect(payload).not.toContain(item);
    expect(payload).not.toContain(entry.evidence[0].thumbnailUrl);
    expect(play.evidence[0].thumbnailUrl).toBe("/play/evidence/three-views-of-the-thames/1");
  });

  it("accepts only complete permutations and resolves a reordered timeline", async () => {
    const entry = await store.get("three-views-of-the-thames");
    if (!entry) throw new Error("Missing Time Warp case");
    const original = investigationForPlay(entry).evidence.map(({ key }) => key);
    const next = moveExhibit(original, 2, 0);
    const solved = moveExhibit(next, 2, 1);
    expect(resolveDeduction(entry, { order: original })?.correct).toBe(false);
    expect(resolveDeduction(entry, { order: solved })?.correct).toBe(true);
    expect(resolveDeduction(entry, { order: [original[0], original[0], original[2]] })).toBeNull();
    expect(resolveDeduction(entry, { order: [original[0]] })).toBeNull();
  });

  it("checks theories without identifying the correct option until resolution", async () => {
    const entry = await store.get("loop-in-motion");
    if (!entry) throw new Error("Missing Connect the Dots case");
    expect(investigationForPlay(entry).options).toContain(entry.answer);
    expect(resolveDeduction(entry, { choice: entry.distractors[0] })?.correct).toBe(false);
    expect(resolveDeduction(entry, { choice: entry.answer })?.correct).toBe(true);
    expect(resolveDeduction(entry, { choice: "not an option" })).toBeNull();
  });

  it("keeps answer keys, raw media and hidden attribution out of all 17 reviewed cases", () => {
    expect(caseSeeds).toHaveLength(17);
    for (const entry of caseSeeds) {
      const play = investigationForPlay(entry);
      const payload = JSON.stringify(play);
      expect(play).not.toHaveProperty("answer");
      expect(play).not.toHaveProperty("answerOrder");
      expect(play).not.toHaveProperty("explanations");
      expect(play).not.toHaveProperty("hints");
      expect(caseSummary(entry).theme).not.toHaveProperty("poster");
      expect(payload).not.toContain(entry.verificationUrl);
      expect(JSON.stringify({ title: play.title, briefing: play.briefing, question: play.question,
        clues: play.evidence.map(({ clue }) => clue) }).toLowerCase()).not.toContain(entry.answer.toLowerCase());
      if (entry.mechanic === "time-warp") {
        expect(play.options).toEqual([]);
        expect(play.evidence.map(({ clue }) => clue).join(" ")).not.toMatch(/\b(?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)\b|\b\d{4}-\d{2}-\d{2}\b/i);
      }
      for (const [index, item] of entry.evidence.entries()) {
        const publicItem = play.evidence[index];
        for (const secret of [item.orianeId, item.publishedAt, item.url, item.playbackUrl, item.thumbnailUrl]) {
          if (secret) expect(payload).not.toContain(secret);
        }
        expect(publicItem).not.toHaveProperty("creator");
        expect(publicItem).not.toHaveProperty("connectionToAnswer");
        expect(publicItem.thumbnailUrl).toBe(item.thumbnailUrl && item.revealStage.thumbnailUrl !== "reveal"
          ? `/play/evidence/${entry.id}/${index + 1}` : null);
      }
    }
  });

  it("keeps the named landmark and dated skating frame sealed", () => {
    for (const [id, index] of [["arches-after-dark", 2], ["three-times-around", 1]] as const) {
      const entry = caseSeeds.find((seed) => seed.id === id)!;
      expect(entry.evidence[index].thumbnailUrl).toBeTruthy();
      expect(investigationForPlay(entry).evidence[index].thumbnailUrl).toBeNull();
    }
  });

  it("allows the visual detail and each contact sheet to resolve against the reviewed evidence", () => {
    const eagle = caseSeeds.filter(({ mechanic }) => mechanic === "eagle-eye");
    const odd = caseSeeds.filter(({ mechanic }) => mechanic === "odd-one-out");
    expect(eagle).toHaveLength(1);
    expect(odd).toHaveLength(4);
    for (const entry of [...eagle, ...odd]) {
      const play = investigationForPlay(entry);
      expect(play.evidence.every(({ thumbnailUrl, clue }) => thumbnailUrl && clue)).toBe(true);
      if (entry.mechanic === "odd-one-out") expect(play.options).toEqual(expect.arrayContaining(play.evidence.map((_, i) => exhibitLabel(i))));
      expect(resolveDeduction(entry, { choice: entry.answer })?.correct).toBe(true);
      expect(resolveDeduction(entry, { choice: entry.distractors[0] })?.correct).toBe(false);
    }
  });
});
