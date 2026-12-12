import { afterEach, describe, expect, it, vi } from "vitest";
import type { DeductionResult, LensEvidenceCard, LensSearchResponse, MissionBrief } from "../contracts/index";
import { fetchMission, searchLens, submitTheory } from "./mission-client";

const evidence: LensEvidenceCard = {
  orianeId: "test-source", platformId: "test-video", platform: "youtube", creator: "test-creator", title: "Test clip",
  caption: null, views: null, publishedAt: "2026-01-01T00:00:00.000Z", url: "https://example.test/source",
  thumbnailUrl: null, playbackUrl: null, transcript: [], ocr: [], frames: [],
};
const mission: MissionBrief = {
  id: "test-mission", title: "Test mission", briefing: "Test brief.", question: "What is visible?",
  initialEvidence: evidence, skill: "observation", actions: [{ id: "test-action", label: "Follow the lead" }],
};
const signal = new AbortController().signal;

afterEach(() => vi.unstubAllGlobals());

describe("mission client", () => {
  it("reads a briefing and posts an action to the Lens using the shared request shape", async () => {
    const result: LensSearchResponse = {
      query: "actual query", mode: "visual", source: "cache", cachedAt: "2026-01-01T00:00:00.000Z",
      results: [evidence], creditsCharged: 0, remainingQuota: 12,
    };
    const fetch = vi.fn().mockResolvedValueOnce(Response.json(mission)).mockResolvedValueOnce(Response.json(result));
    vi.stubGlobal("fetch", fetch);
    expect(await fetchMission(mission.id, signal)).toEqual({ ok: true, data: mission });
    const input = { missionId: mission.id, actionId: "test-action" };
    expect(await searchLens(input, signal)).toEqual({ ok: true, data: result });
    expect(fetch).toHaveBeenLastCalledWith("/api/lens/search", expect.objectContaining({
      body: JSON.stringify(input), method: "POST", signal,
    }));
  });

  it("passes through a live search's estimated credit flag", async () => {
    const result: LensSearchResponse = { query: "miniatures", mode: "text", source: "live", results: [evidence],
      creditsCharged: 50, creditsEstimated: true, remainingQuota: 174 };
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json(result)));
    expect(await searchLens({ missionId: mission.id, query: "miniatures", mode: "text" }, signal)).toEqual({ ok: true, data: result });
  });

  it.each(["full", "partial-no-evidence", "wrong-with-relevant-evidence", "wrong"] as const)("reads the %s verdict", async (outcome) => {
    const response: DeductionResult = { outcome, evidenceVerdicts: [], feedback: "Review the evidence.", skillAwards: [] };
    const fetch = vi.fn().mockResolvedValue(Response.json(response));
    vi.stubGlobal("fetch", fetch);
    const submission = { theory: "Test theory", evidenceIds: [evidence.orianeId], observation: "Test observation" };
    expect(await submitTheory(mission.id, submission, signal)).toEqual({ ok: true, data: response });
    expect(fetch).toHaveBeenCalledWith("/api/lens/missions/test-mission/deduction", expect.objectContaining({ body: JSON.stringify(submission) }));
  });

  it("keeps errors and malformed success payloads out of the evidence renderer", async () => {
    const fetch = vi.fn().mockResolvedValueOnce(Response.json({ kind: "quota", message: "No credits left." }, { status: 429 }))
      .mockResolvedValueOnce(Response.json({ source: "live", results: [{ title: "Incomplete" }] }))
      .mockResolvedValueOnce(new Response("Gateway timeout", { status: 504 }));
    vi.stubGlobal("fetch", fetch);
    const input = { missionId: mission.id, query: "Public bridge", mode: "text" } as const;
    expect(await searchLens(input, signal)).toMatchObject({ ok: false, error: { kind: "quota" } });
    expect(await searchLens(input, signal)).toMatchObject({ ok: false, error: { kind: "upstream" } });
    expect(await searchLens(input, signal)).toMatchObject({ ok: false, error: { kind: "timeout" } });
  });
});
