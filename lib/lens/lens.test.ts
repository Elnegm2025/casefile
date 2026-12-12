import { describe, expect, it, vi } from "vitest";
import { flagshipMissionId, getMission, getWarmSearch } from "../missions";
import { OrianeTimeoutError } from "../oriane/client";
import { cacheKey, resolveQuery } from "./query";
import { createLensService } from "./service";
import { LensStore, memoryDocuments } from "./store";

vi.mock("server-only", () => ({}));

const first = ["visitor-1", "ip-1"] as const;
const otherIp = ["visitor-2", "ip-2"] as const;
const query = { query: "scale model", mode: "text" } as const;
const day = () => new Date("2026-12-12T13:00:00Z");

describe("Lens guardrails and results", () => {
  it("resolves curated actions and canonicalizes equivalent bounded free searches", () => {
    expect(resolveQuery({ missionId: flagshipMissionId, actionId: "scan-effects" }, getMission)).toEqual({ query: "practical effects", mode: "text" });
    const free = resolveQuery({ missionId: flagshipMissionId, query: " ＳＣＡＬＥ  model ", mode: "text" }, getMission)!;
    expect(cacheKey(free)).toBe(cacheKey(query));
    expect(cacheKey({ ...query, mode: "visual" })).not.toBe(cacheKey(query));
    for (const input of [
      { missionId: "unknown", query: "scale model", mode: "text" },
      { missionId: flagshipMissionId, actionId: "scan-effects", query: "override" },
      { missionId: flagshipMissionId, query: "x".repeat(121), mode: "text" },
      { missionId: flagshipMissionId, query: "hello\nworld", mode: "text" },
    ]) expect(resolveQuery(input, getMission)).toBeUndefined();
  });

  it("charges one reservation for concurrent identical requests and returns zero-credit cache hits", async () => {
    const docs = memoryDocuments();
    const upstream = vi.fn(async () => ({ results: [], creditsCharged: 8 }));
    const options = { store: new LensStore(docs, { visitor: 58, global: 116 }), warm: getWarmSearch, upstream,
      reservation: 58, liveEnabled: true, now: day };
    const search = createLensService(options);
    const responses = await Promise.all([search(query, first), search(query, first)]);
    expect(responses.map(({ source }) => source).sort()).toEqual(["cache", "live"]);
    expect(responses.map(({ creditsCharged }) => creditsCharged).sort()).toEqual([0, 8]);
    expect(upstream).toHaveBeenCalledOnce();
    const coldProcess = createLensService({ ...options, store: new LensStore(docs, { visitor: 58, global: 116 }) });
    expect(await coldProcess(query, first)).toMatchObject({ source: "cache", cachedAt: day().toISOString(), creditsCharged: 0, remainingQuota: 0 });
    await expect(coldProcess({ ...query, query: "other query" }, ["new-cookie", "ip-1"])).rejects.toMatchObject({ kind: "quota" });
  });

  it("serves recorded Lens results with the original time and types uncached replay misses", async () => {
    const store = new LensStore(memoryDocuments(), { visitor: 58, global: 58 });
    const upstream = vi.fn();
    const original = { ...query, cachedAt: "2025-10-01T00:00:00.000Z", results: [] };
    const disk = vi.fn().mockResolvedValueOnce(original).mockResolvedValue(undefined);
    const search = createLensService({ store, warm: getWarmSearch, replay: disk, upstream,
      reservation: 58, liveEnabled: false, mode: "replay", now: day });
    expect(await search(query, first)).toEqual({ ...original, source: "cache", replay: true,
      creditsCharged: 0, remainingQuota: 0 });
    await expect(search(query, first)).rejects.toMatchObject({ kind: "offline" });
    expect(upstream).not.toHaveBeenCalled();
    expect(await store.remaining(day(), first)).toBe(58);
  });

  it("enforces the global and joint cookie/IP cap atomically across stores and resets by UTC day", async () => {
    const docs = memoryDocuments();
    const stores = Array.from({ length: 3 }, () => new LensStore(docs, { visitor: 58, global: 116 }));
    const reservations = await Promise.all(stores.map((store, i) => store.reserve(day(), [`cookie-${i}`, `ip-${i}`], 58)));
    expect(reservations.filter((result) => result === 0)).toHaveLength(2);
    expect(await stores[0].reserve(day(), ["new-cookie", "new-ip"], 58)).toBeUndefined();
    expect(await stores[0].reserve(new Date("2026-12-13T00:00:00Z"), first, 58)).toBe(0);
    expect(await stores[0].reserve(new Date("2026-12-13T00:00:00Z"), ["visitor-1", "new-ip"], 58)).toBeUndefined();
  });

  it("returns genuine warm candidates when live is disabled or Blob is down", async () => {
    const docs = memoryDocuments();
    docs.read = async () => { throw new Error("Blob unavailable"); };
    const upstream = vi.fn();
    const options = { store: new LensStore(docs, { visitor: 58, global: 58 }), warm: getWarmSearch,
      upstream, reservation: 58, now: day };
    const curated = { query: "miniature set", mode: "text" } as const;
    for (const liveEnabled of [false, true]) {
      const search = createLensService({ ...options, liveEnabled });
      expect(await search(curated, first)).toMatchObject({ ...getWarmSearch(curated), source: "cache", creditsCharged: 0, remainingQuota: 0 });
      await expect(search(query, first)).rejects.toMatchObject({ kind: "upstream" });
    }
    expect(upstream).not.toHaveBeenCalled();
  });

  it("types upstream failures and timeouts, never fabricates evidence, and keeps the reservation", async () => {
    const upstream = vi.fn().mockRejectedValueOnce(new OrianeTimeoutError()).mockRejectedValueOnce(new Error());
    const store = new LensStore(memoryDocuments(), { visitor: 58, global: 116 });
    const search = createLensService({ store, warm: getWarmSearch, upstream, reservation: 58, liveEnabled: true, now: day });
    await expect(search(query, first)).rejects.toMatchObject({ kind: "timeout" });
    await expect(search(query, otherIp)).rejects.toMatchObject({ kind: "upstream" });
    expect(await store.cache(cacheKey(query), day())).toBeUndefined();
    expect(await store.remaining(day(), first)).toBe(0);
  });
});
