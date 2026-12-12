import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "./route";

const mocks = vi.hoisted(() => ({
  reserve: vi.fn(),
  put: vi.fn(),
  list: vi.fn(),
  generate: vi.fn(),
}));

vi.mock("../../../../lib/oriane/client", () => ({ Oriane: class {
  searchUsage = { reportedCredits: 164, reservedCredits: 164, requestIds: ["request-id"] };
} }));
vi.mock("../../../../lib/store/blob", () => ({ BlobCaseStore: class {
  list = mocks.list;
  listForGeneration = mocks.list;
  reserveGenerationCredits = mocks.reserve;
  putIfNew = mocks.put;
} }));
vi.mock("../../../../lib/pipeline/generate", async (original) => ({
  ...await original<typeof import("../../../../lib/pipeline/generate")>(), generateCase: mocks.generate,
}));

function request(authorization?: string, accept = "application/json", body = JSON.stringify({ interests: ["technology"], difficulty: "curious" })) {
  return new Request("http://localhost/api/admin/generate", {
    method: "POST", headers: { "Content-Type": "application/json", accept, ...(authorization && { authorization }) }, body,
  });
}

describe("admin generation", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.stubEnv("CASEFILE_ADMIN_TOKEN", "test-admin");
    vi.stubEnv("CASEFILE_ORIANE_MODE", "live");
    mocks.list.mockResolvedValue([]);
  });
  afterEach(() => vi.unstubAllEnvs());

  it("does not reserve credits or generate for anonymous, wrong-token or invalid requests", async () => {
    expect((await POST(request())).status).toBe(401);
    expect((await POST(request("Bearer bad-token"))).status).toBe(401);
    expect((await POST(request("Bearer test-admin", "application/json", "{}"))).status).toBe(400);
    expect(mocks.reserve).not.toHaveBeenCalled();
    expect(mocks.generate).not.toHaveBeenCalled();
  });

  it("reserves the full cap before generating and never searches when the quota is exhausted", async () => {
    mocks.reserve.mockResolvedValue(false);
    expect((await POST(request("Bearer test-admin"))).status).toBe(429);
    expect(mocks.reserve).toHaveBeenCalledWith(expect.any(Date), 200, 1000);
    expect(mocks.generate).not.toHaveBeenCalled();
  });

  it("streams progress and only returns the case ID and usage after storing a validated case", async () => {
    mocks.reserve.mockResolvedValue(true);
    mocks.put.mockResolvedValue(true);
    mocks.generate.mockImplementation(async (_client, _input, _existing, _now, progress) => {
      progress("loading");
      progress("validating");
      return { id: "validated", answer: "server-only answer" };
    });
    const response = await POST(request("Bearer test-admin", "application/x-ndjson"));
    expect(response.headers.get("Content-Type")).toBe("application/x-ndjson");
    const events = (await response.text()).trim().split("\n").map((line) => JSON.parse(line));
    expect(events).toEqual([{ state: "loading" }, { state: "validating" }, {
      state: "ready", status: 201, caseId: "validated",
      usage: { reportedCredits: 164, reservedCredits: 164, requestIds: ["request-id"] },
    }]);
    expect(mocks.put).toHaveBeenCalledWith({ id: "validated", answer: "server-only answer" });
  });

  it("dry-runs recorded generation without mutating Blob or its quota ledger", async () => {
    vi.stubEnv("CASEFILE_ORIANE_MODE", "replay");
    mocks.generate.mockResolvedValue({ id: "reviewed" });
    const response = await POST(request("Bearer test-admin"));
    expect(await response.json()).toMatchObject({ state: "ready", caseId: "reviewed", replay: true });
    expect(mocks.reserve).not.toHaveBeenCalled();
    expect(mocks.put).not.toHaveBeenCalled();
  });
});
