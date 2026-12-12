import { describe, expect, it } from "vitest";
import records from "../../data/cases/index.json";
import { StaticCaseStore } from "./static";

describe("V2 static case store", () => {
  it("migrates all five reviewed cases without changing verified evidence", async () => {
    const store = new StaticCaseStore();
    expect((await store.list()).map((entry) => entry.id)).toEqual([
      "blue-hour-crossing",
      "light-above-the-roofs",
      "arches-after-dark",
      "loop-in-motion",
      "three-views-of-the-thames",
    ]);
    for (const legacy of records) {
      const entry = await store.get(legacy.id);
      expect(entry).toMatchObject({
        answer: legacy.choices[legacy.answerIndex],
        distractors: legacy.choices.filter((_, index) => index !== legacy.answerIndex),
        evidence: legacy.evidence,
        verificationUrl: legacy.verificationUrl,
      });
      for (const item of entry?.evidence ?? []) {
        expect(item.primaryContext).not.toBe("");
        expect(item.connectionToAnswer).toBe(item.relevance);
        expect(item.evidence[0].timestampSeconds).toBe(item.cueSeconds);
        expect(item.revealStage.url).toBe("reveal");
        expect(entry?.explanations.byEvidenceId[item.orianeId]).toBe(item.relevance);
      }
    }
  });

  it("keeps Time Warp upload dates sealed and uses verified timestamps for the answer order", async () => {
    const entry = await new StaticCaseStore().get("three-views-of-the-thames");
    if (entry?.mechanic !== "time-warp") throw new Error("Expected Time Warp");
    const dates = entry.answerOrder.map((id) => entry.evidence.find((item) => item.orianeId === id)?.publishedAt);
    expect(dates).toEqual(["2026-11-10T18:00:22.000Z", "2026-11-11T08:01:12.000Z", "2026-11-13T18:32:01.000Z"]);
    expect(entry.evidence.map((item) => item.revealStage.publishedAt)).toEqual(["reveal", "reveal", "reveal"]);
  });

  it("keeps inserted cases and first completion per player in the current instance only", async () => {
    const seed = new StaticCaseStore();
    const entry = await seed.get("blue-hour-crossing");
    if (!entry) throw new Error("Expected a seed case");
    const store = new StaticCaseStore([]);
    expect(await store.get(entry.id)).toBeUndefined();
    await store.put(entry);
    expect(await store.get(entry.id)).toEqual(entry);

    const attempt = { caseId: entry.id, correct: false, completedAt: "2026-12-12T08:12:00Z" };
    expect(await store.markPlayed("guest-a", attempt)).toEqual([attempt]);
    expect(await store.markPlayed("guest-a", { ...attempt, correct: true })).toEqual([attempt]);
    const second = { ...attempt, correct: true };
    expect(await store.markPlayed("guest-b", second)).toEqual([second]);
    await expect(new StaticCaseStore([]).markPlayed("guest-a", attempt)).rejects.toThrow("unknown case");
  });
});
