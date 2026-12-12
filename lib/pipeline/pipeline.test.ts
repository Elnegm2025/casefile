import { describe, expect, it, vi } from "vitest";
import { caseSeeds } from "../../data/cases/v2";
import type { CaseV2, Progress } from "../contracts/index";
import type { Oriane, SearchBody } from "../oriane/client";
import { caseFingerprint, validateProposal, type Proposal, type Source } from "./evidence";
import { generateCase } from "./generate";
import { recommendFromCache } from "./recommend";

const makeSources = (): Source[] => [8, 18, 28].map((day, i) => ({
  id: `cnt_puzzle${i}`, platform: "youtube", platformId: `abcdefghij${i}`, profileHandle: `creator${i}`,
  format: "video", title: ["3D Printing a chess set", "I tried 3D printing for 24 hours", "3D printing a lost toy"][i],
  caption: "I tried 3D printing.", publishedAt: `2026-09-${String(day).padStart(2, "0")}T09:00:00.000Z`, viewsCount: 0,
  media: [{ type: "video", duration: 25, caption: null, transcriptChunks: [
    { startSeconds: 3.2, endSeconds: 4, text: "I tried 3D printing a model." },
  ], frames: [{ id: "frame", position: 0, timestampSeconds: 3.2, onScreenTextRegions: [{ text: "3D printing", polygon: [] }],
    url: "https://social-catalog-static.oriane.xyz/frame.webp" }] }],
}));

function fakeSearch(full = makeSources(), basic = makeSources()) {
  const mock = vi.fn()
    .mockResolvedValueOnce({ data: { results: basic } })
    .mockResolvedValueOnce({ data: { results: full } });
  return { search: mock as unknown as Oriane["search"], mock };
}

describe("context and evidence generation", () => {
  it("selects an interest and confirms a redacted clue against each full source", async () => {
    const { search, mock } = fakeSearch();
    const progress = vi.fn();
    const entry = await generateCase({ search }, { interests: ["technology"], difficulty: "curious" }, [], new Date("2026-12-12"), progress);
    expect(mock.mock.calls).toMatchObject([
      [{ filters: { caption: { includesExactly: { values: ["3D printing", "3d printer", "3d printed", "three d printing"] } },
        transcript: { includesExactly: { values: expect.arrayContaining(["3D printing"]) } } } }, 4, "basic", "viewsCount:desc"],
      [{ filters: { id: { includes: ["cnt_puzzle0", "cnt_puzzle1", "cnt_puzzle2"] } } }, 3, "full", "publishedAt:desc"],
    ]);
    expect(progress.mock.calls).toEqual([["loading"], ["validating"]]);
    expect(entry).toMatchObject({ mechanic: "connect-the-dots", answer: "3D printing", interests: ["technology"] });
    expect(entry?.evidence).toHaveLength(3);
    for (const item of entry?.evidence ?? []) {
      expect(item).toMatchObject({ thumbnailUrl: null, views: 0, leakRisk: "high",
        evidence: [{ kind: "spoken", timestampSeconds: 3.2 }], revealStage: { evidence: "reveal", url: "reveal" } });
      expect(item.clue.toLowerCase()).not.toContain("3d printing");
    }
  });

  it("masks compacted hashtag answers without rejecting the clue", async () => {
    const sources = makeSources();
    sources[0].title += " #3DPrinting";
    const { search } = fakeSearch(sources);
    const entry = await generateCase({ search }, { interests: ["technology"], difficulty: "curious" }, []);
    expect(entry?.evidence[0].clue).toContain("▰▰▰ a chess set ▰▰▰");
  });

  it("rejects discovery matches when full evidence cannot support the theme", async () => {
    const sources = makeSources();
    sources[0].title = "An unrelated travel diary";
    sources[0].caption = "I took the train to the mountains.";
    const { search } = fakeSearch(sources);
    expect(await generateCase({ search }, { interests: ["technology"], difficulty: "curious" }, [])).toBeUndefined();
  });

  it("uses a fourth candidate when one fails full review without exceeding 200 credits", async () => {
    const basic = makeSources();
    basic.push({ ...basic[2], id: "cnt_spare", platformId: "abcdefghij3", profileHandle: "creator3", title: "3D printing an old radio" });
    const full = structuredClone(basic);
    full[0].media[0].frames = [];
    full[0].media[0].transcriptChunks = [];
    const { search, mock } = fakeSearch(full, basic);
    const result = await generateCase({ search }, { interests: ["technology"], difficulty: "curious" }, []);
    expect(result?.evidence.map(({ orianeId }) => orianeId)).toEqual(["cnt_puzzle1", "cnt_puzzle2", "cnt_spare"]);
    expect(mock.mock.calls.map(([, count, projection]) => [count, projection])).toEqual([[4, "basic"], [4, "full"]]);
    expect(mock.mock.calls.reduce((credits, [, count, projection]) => credits + count * (projection === "basic" ? 2 : 48), 0)).toBe(200);
  });

  it("asks Oriane to exclude used clips before limiting the discovery page", async () => {
    const existing = [caseSeeds[0], caseSeeds[1]];
    const used = existing.flatMap(({ evidence }) => evidence.map(({ orianeId }) => orianeId));
    const fresh = makeSources();
    const ranked = [...used.map((id) => ({ ...fresh[0], id })), ...fresh];
    const mock = vi.fn(async ({ filters }: SearchBody, limit: number, projection: string) => ({
      data: { results: projection === "basic"
        ? ranked.filter(({ id }) => !filters?.id?.excludes?.includes(id)).slice(0, limit)
        : fresh },
    }));
    const result = await generateCase({ search: mock as unknown as Oriane["search"] },
      { interests: ["technology"], difficulty: "curious" }, existing);
    expect(mock.mock.calls[0][0].filters?.id?.excludes).toEqual([...new Set(used)]);
    expect(result?.evidence.map(({ orianeId }) => orianeId)).toEqual(fresh.map(({ id }) => id));
  });

  it("caps discovery at 500 total filter values and skips used clips beyond the cap", async () => {
    const fresh = makeSources();
    const existing = Array.from({ length: 167 }, (_, i) => {
      const seed = caseSeeds[0];
      return { ...seed, evidence: seed.evidence.map((item, j) => ({ ...item, orianeId: `cnt_used${i * 3 + j}` })) };
    });
    const overflow = { ...fresh[0], id: "cnt_used500" };
    const mock = vi.fn(async ({ filters }: SearchBody, limit: number, projection: string) => {
      if (projection === "full") return { data: { results: fresh } };
      const total = (filters?.id?.excludes?.length ?? 0) + (filters?.platform?.includes?.length ?? 0) +
        (filters?.format?.includes?.length ?? 0) + (filters?.caption?.includesExactly?.values.length ?? 0) +
        (filters?.transcript?.includesExactly?.values.length ?? 0);
      if (total > 500) throw new Error("QUERY_SIZE_EXCEEDED");
      expect(total).toBe(500);
      expect(filters?.id?.excludes).not.toContain(overflow.id);
      return { data: { results: [overflow, ...fresh].slice(0, limit) } };
    });
    const result = await generateCase({ search: mock as unknown as Oriane["search"] },
      { interests: ["technology"], difficulty: "curious" }, existing);
    expect(mock.mock.calls[1][0].filters?.id?.includes).toEqual(fresh.map(({ id }) => id));
    expect(result?.evidence.map(({ orianeId }) => orianeId)).toEqual(fresh.map(({ id }) => id));
  });

  it("tries another requested interest when discovery falls short, with one bounded full review", async () => {
    const sources = makeSources();
    const mock = vi.fn()
      .mockResolvedValueOnce({ data: { results: [] } })
      .mockResolvedValueOnce({ data: { results: [] } })
      .mockResolvedValueOnce({ data: { results: sources } })
      .mockResolvedValueOnce({ data: { results: sources } });
    const result = await generateCase({ search: mock as unknown as Oriane["search"] },
      { interests: ["food", "travel", "technology"], difficulty: "curious" }, []);
    expect(mock.mock.calls.slice(0, 3).map(([body]) => body.filters.caption.includesExactly.values[0]))
      .toEqual(["Latte art", "Funicular", "3D printing"]);
    expect(mock.mock.calls.map(([, count, projection]) => [count, projection]))
      .toEqual([[4, "basic"], [4, "basic"], [4, "basic"], [3, "full"]]);
    expect(result?.interests).toEqual(["technology"]);
  });

  it.each(["This is not 3D printing.", "We didn't use 3D printing.", "I made this without any 3D printing."])("rejects explicit denial in full speech: %s", async (text) => {
    const sources = makeSources();
    sources[0].media[0].transcriptChunks![0].text = text;
    const { search } = fakeSearch(sources);
    expect(await generateCase({ search }, { interests: ["technology"], difficulty: "curious" }, [])).toBeUndefined();
  });

  it.each(["No special tools — 3D printing a chess set", "No tools for 3D printing a chess set", "Without any special tools — 3D printing a chess set"])(
    "does not mistake negation of tools for negation of the subject: %s", async (title) => {
      const sources = makeSources();
      sources[0].title = title;
      const { search } = fakeSearch(sources, sources);
      const result = await generateCase({ search }, { interests: ["technology"], difficulty: "curious" }, []);
      expect(result?.answer).toBe("3D printing");
    },
  );

  it("selects Time Warp only from distinguishable windows and seals the exact timestamps", async () => {
    const { search } = fakeSearch();
    const entry = await generateCase({ search }, { interests: ["technology"], difficulty: "detective" }, []);
    expect(entry).toMatchObject({
      mechanic: "time-warp", answer: "01 → 02 → 03",
      answerOrder: ["cnt_puzzle0", "cnt_puzzle1", "cnt_puzzle2"],
      evidence: [expect.objectContaining({ revealStage: expect.objectContaining({ publishedAt: "reveal" }) }),
        expect.any(Object), expect.any(Object)],
    });
  });

  it("rejects incidental thematic evidence, alias leakage and hallucinated timestamps", () => {
    const rows = makeSources();
    const proposal: Proposal = {
      id: "a-puzzle", title: "A Puzzle", releaseDate: "2026-12-12", interests: ["technology"],
      difficulty: "curious", mechanic: "connect-the-dots", theme: { palette: { light: "#ffffff", dark: "#333333" }, poster: null },
      answer: "3D printing", aliases: ["3D printer"], distractors: ["Laser cutting", "Milling", "Casting"],
      question: "What connects these videos?", briefing: "Three videos make an object.", notes: "Each creator describes the topic.",
      hints: ["Start with a model.", "Material is not carved out."],
      annotations: rows.map(({ id }) => ({
        orianeId: id, primaryContext: "A maker describes the manufacturing process.", role: "primary",
        connectionToAnswer: "The creator names the manufacturing method.", clue: "Look at the model.",
        excerpt: { kind: "spoken", excerpt: "I tried 3D printing a model.", timestampSeconds: 3.2 },
      })),
    };
    const [first, ...other] = proposal.annotations;
    expect(() => validateProposal({ ...proposal, title: "3D-printer", annotations: proposal.annotations }, rows)).toThrow("leaks");
    expect(() => validateProposal({ ...proposal, title: "#3DPrinting" }, rows)).toThrow("leaks");
    expect(() => validateProposal({ ...proposal, annotations: [{ ...first, role: "incidental" }, ...other] }, rows)).toThrow("Incidental");
    expect(() => validateProposal({ ...proposal, annotations: [{ ...first, excerpt: { ...first.excerpt, timestampSeconds: 4 } }, ...other] }, rows)).toThrow("timestamped");
    expect(() => validateProposal({ ...proposal, annotations: [{ ...first, previewAt: 3.2 }, ...other] }, rows)).toThrow("spoiler-bearing");
    rows[0].media[0].frames![0].onScreenTextRegions![0].text = "#3dprinting";
    expect(() => validateProposal({ ...proposal, annotations: [{ ...first, previewAt: 3.2 }, ...other] }, rows)).toThrow("spoiler-bearing");
    rows[0].title = "This is not actually 3D printing.";
    expect(() => validateProposal(proposal, rows)).toThrow("negates the shared subject");
  });
});

describe("recommendations and reviewed seeds", () => {
  it("ranks shared interests and filters played cases and duplicate source sets", () => {
    const sport = caseSeeds.find(({ id }) => id === "the-third-board")!;
    const travel = caseSeeds.find(({ id }) => id === "rails-at-an-angle")!;
    const progress: Progress = { xp: 0, level: 1, correctRate: 0, streak: 0, achievements: [], completedCases: [
      { caseId: sport.id, completedAt: "2026-12-12", correct: true },
    ] };
    const duplicate: CaseV2 = { ...sport, id: "other-id" };
    const recommendations = recommendFromCache({
      profile: { nickname: "Guest", avatar: { emoji: "🕵️", background: "#cccccc" },
        interests: ["travel"], difficulty: "curious", preferredMechanics: ["eagle-eye"] },
      progress, cases: [sport, duplicate, ...caseSeeds.filter(({ id }) => id !== sport.id)],
    });
    expect(recommendations[0]).toEqual(travel);
    expect(recommendations.map(({ id }) => id)).not.toContain("other-id");
    expect(recommendations.map(({ id }) => id)).not.toContain(sport.id);
  });

  it("includes unique reviewed cases with complete excerpts and sealed answer-bearing fields", () => {
    const reviewed = caseSeeds.filter((item) => item.explanations.summary !== "");
    expect(reviewed.length).toBeGreaterThan(5);
    expect(new Set(reviewed.map(caseFingerprint)).size).toBe(reviewed.length);
    expect(new Set(reviewed.flatMap(({ interests }) => interests)).size).toBeGreaterThanOrEqual(9);
    for (const entry of reviewed) {
      for (const exhibit of entry.evidence) {
        expect(exhibit.primaryContext).not.toBe("");
        expect(exhibit.evidence[0].excerpt).not.toBe("");
        expect(exhibit.connectionToAnswer).not.toBe("");
        expect(exhibit.revealStage.url).toBe("reveal");
      }
    }
  });
});
