import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { searchOriane } from "../lens/upstream";
import { Oriane } from "./client";
import { listRecordings, readRecording } from "./cache";

vi.mock("server-only", () => ({}));

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("optional Oriane usage metadata", () => {
  it("preserves successful results for admin generation even if usage is not reported", async () => {
    vi.stubEnv("CASEFILE_ORIANE_MODE", undefined);
    vi.stubEnv("VERCEL_ENV", "production");
    vi.stubEnv("ORIANE_API_KEY", "test-key");
    vi.stubGlobal("fetch", vi.fn()
      .mockResolvedValueOnce(Response.json({ data: [{ reason: "search_contents_basic", unit: "row", credits: 2 }] }))
      .mockResolvedValueOnce(Response.json({ data: { results: [{ id: "cnt_reviewed" }] }, metadata: { requestId: "req_search" } })));
    const client = new Oriane();
    expect((await client.search({ operator: "and" }, 1)).data.results).toEqual([{ id: "cnt_reviewed" }]);
    expect(client.searchUsage).toEqual({ reportedCredits: null, reservedCredits: 2, requestIds: ["req_search"] });
  });

  it("runs a visual Lens query with unreported asset usage and labels its reserved fallback", async () => {
    vi.stubEnv("CASEFILE_ORIANE_MODE", "live");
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

it("fails offline without fetch, records a paid response once, and replays it without credentials", async () => {
  const dir = await mkdtemp(join(tmpdir(), "casefile-oriane-"));
  vi.stubEnv("CASEFILE_ORIANE_CACHE_DIR", dir);
  vi.stubEnv("CASEFILE_ORIANE_MODE", undefined);
  vi.stubEnv("VERCEL_ENV", "preview");
  vi.stubEnv("VERCEL", undefined);
  vi.stubEnv("ORIANE_API_KEY", "test-key");
  const fetch = vi.fn()
    .mockResolvedValueOnce(Response.json({ data: [{ reason: "search_contents_basic", unit: "row", credits: 2 }] }))
    .mockResolvedValueOnce(Response.json({ data: { results: [{ id: "cnt_saved" }] }, metadata: { creditsConsumed: 2 } }));
  vi.stubGlobal("fetch", fetch);
  const body = { operator: "and" } as const;
  try {
    await expect(new Oriane().search(body, 1)).rejects.toThrow("offline replay mode");
    expect(fetch).not.toHaveBeenCalled();
    vi.stubEnv("CASEFILE_ORIANE_MODE", "record");
    const response = await new Oriane().search(body, 1);
    const [key] = await listRecordings("requests");
    expect(await readRecording("requests", key)).toMatchObject({
      creditsCharged: 2, fetchedAt: expect.any(String), body, response,
    });
    fetch.mockResolvedValueOnce(Response.json({ data: [{ reason: "search_contents_basic", unit: "row", credits: 3 }] }));
    await expect(new Oriane().search(body, 19)).rejects.toThrow("recording credit cap");
    expect(fetch).toHaveBeenCalledTimes(3);
    vi.stubEnv("CASEFILE_ORIANE_MODE", "replay");
    vi.stubEnv("ORIANE_API_KEY", undefined);
    const replay = new Oriane();
    expect(await replay.search(body, 1)).toEqual(response);
    expect(replay.totalUsage.reportedCredits).toBe(0);
    await expect(replay.search(body, 2)).rejects.toThrow("offline replay mode");
    await expect(replay.textAsset("a visual cache miss")).rejects.toThrow("offline replay mode");
    expect(fetch).toHaveBeenCalledTimes(3);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
