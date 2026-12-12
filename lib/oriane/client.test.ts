import { afterEach, describe, expect, it, vi } from "vitest";
import { searchOriane } from "../lens/upstream";
import { Oriane } from "./client";

vi.mock("server-only", () => ({}));

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("optional Oriane usage metadata", () => {
  it("preserves successful results for admin generation even if usage is not reported", async () => {
    vi.stubEnv("ORIANE_API_KEY", "test-key");
    vi.stubGlobal("fetch", vi.fn()
      .mockResolvedValueOnce(Response.json({ data: [{ reason: "search_contents_basic", unit: "row", credits: 2 }] }))
      .mockResolvedValueOnce(Response.json({ data: { results: [{ id: "cnt_reviewed" }] }, metadata: { requestId: "req_search" } })));
    const client = new Oriane();
    expect((await client.search({ operator: "and" }, 1)).data.results).toEqual([{ id: "cnt_reviewed" }]);
    expect(client.searchUsage).toEqual({ reportedCredits: null, reservedCredits: 2, requestIds: ["req_search"] });
  });

  it("runs a visual Lens query with unreported asset usage and labels its reserved fallback", async () => {
    vi.stubEnv("ORIANE_API_KEY", "test-key");
    const fetch = vi.fn()
      .mockResolvedValueOnce(Response.json({ data: [
        { reason: "create_asset", unit: "call", credits: 2 },
        { reason: "search_contents_basic", unit: "row", credits: 2 },
      ] }))
      .mockResolvedValueOnce(Response.json({ data: { id: "asset_test" } }))
      .mockResolvedValueOnce(Response.json({ data: { results: [] }, metadata: { creditsConsumed: 0, requestId: "req_search" } }));
    vi.stubGlobal("fetch", fetch);
    expect(await searchOriane({ mode: "visual", query: "model cars" })).toEqual({
      results: [], creditsCharged: 10, creditsEstimated: true,
    });
    expect(fetch).toHaveBeenCalledTimes(3);
  });
});
