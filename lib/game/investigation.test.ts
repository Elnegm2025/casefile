import { describe, expect, it } from "vitest";
import { StaticCaseStore } from "../store/static";
import { investigationForPlay, moveExhibit, resolveDeduction } from "./investigation";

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
});
