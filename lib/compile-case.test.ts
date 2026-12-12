import { describe, expect, it } from "vitest";
import { compileCase, dedupe, type Candidate, type CaseDraft } from "./compile-case";
import records from "../data/cases/index.json";

const draft: CaseDraft = {
  id: "test-dossier", title: "Test dossier", releaseDate: "2026-12-12",
  briefing: "Watch the skyline.", choices: ["Aster", "Bramble", "Clover", "Daisy"], answerIndex: 1,
  answerAliases: ["Bruyère"], hints: ["Look up.", "Look for the stonework."], reveal: "This is the answer.",
  verificationUrl: "https://example.com/verification",
  evidence: [1, 2, 3].map((index) => ({ orianeId: `id-${index}`, cueSeconds: 0, clue: "Notice the shadows.", relevance: "This exhibits the characteristic shadow." })),
};
const rows: Candidate[] = [1, 2, 3].map((index) => ({
  id: `id-${index}`, platform: "youtube", platformId: `Video00000${index}`, platformType: "short", profileHandle: "review-test",
  title: "Our day out", caption: null, thumbnailMediaUrl: "https://example.com/preview", publishedAt: "2026-11-10T00:00:00Z",
  viewsCount: 0, format: "video", media: [{ type: "video", duration: 12, caption: null }],
}));

describe("reviewed case compiler", () => {
  it("deduplicates Oriane IDs and platform post IDs", () => {
    expect(dedupe([...rows, { ...rows[0], id: "different" }, { ...rows[0], platformId: "different" }])).toEqual(rows);
    expect(() => compileCase({ ...draft, evidence: [draft.evidence[0], draft.evidence[1], draft.evidence[0]] }, rows)).toThrow("duplicate videos");
  });

  it("retains zero views but rejects missing metrics or missing evidence", () => {
    expect(compileCase(draft, rows).evidence[0]).toMatchObject({ creator: "review-test", views: 0, url: "https://www.youtube.com/watch?v=Video000001" });
    expect(() => compileCase(draft, [{ ...rows[0], viewsCount: null }, ...rows.slice(1)])).toThrow("Incomplete video metadata");
    expect(() => compileCase(draft, rows.slice(0, 2))).toThrow("Missing Oriane evidence");
  });

  it("rejects answer aliases in copy, visible titles and selected preview OCR", () => {
    expect(() => compileCase({ ...draft, hints: ["Look at BRUYERE", "Look up"] }, rows)).toThrow("Answer leaks");
    expect(() => compileCase(draft, [{ ...rows[0], title: "A Bramble postcard" }, ...rows.slice(1)])).toThrow("Answer leaks");
    const reviewed = { ...draft, evidence: [{ ...draft.evidence[0], previewAt: 0.2 }, ...draft.evidence.slice(1)] };
    const frame = { id: "frame", position: 1, timestampSeconds: 0.2, url: "https://example.com/frame", onScreenTextRegions: [{ text: "Bruyère", polygon: [] }] };
    expect(() => compileCase(reviewed, [{ ...rows[0], media: [{ ...rows[0].media[0], frames: [frame] }] }, ...rows.slice(1)])).toThrow("spoiler-bearing");
  });

  it("ships three catalog-backed cases with unique source IDs, dates and valid official player hosts", () => {
    expect(records.length).toBeGreaterThanOrEqual(3);
    expect(new Set(records.map((item) => item.releaseDate)).size).toBe(records.length);
    const evidence = records.flatMap((item) => item.evidence);
    expect(new Set(evidence.map((item) => item.orianeId)).size).toBe(evidence.length);
    for (const item of evidence) {
      expect(item.orianeId).toMatch(/^cnt_/);
      expect(["www.youtube-nocookie.com", "www.tiktok.com"]).toContain(new URL(item.playbackUrl!).hostname);
    }
  });
});
