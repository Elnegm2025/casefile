import { describe, expect, it, vi } from "vitest";
import { flagshipMissionId } from "../../../../../data/missions/ids";
import { GET } from "./route";
import { POST } from "./deduction/route";

vi.mock("server-only", () => ({}));

const url = "http://localhost/api/lens/missions/";
const context = (id: string) => ({ params: Promise.resolve({ id }) });

describe("mission HTTP boundary", () => {
  it("returns the public briefing without query or verification rules", async () => {
    const result = await GET(new Request(url + flagshipMissionId), context(flagshipMissionId));
    expect(result.status).toBe(200);
    const brief = await result.json();
    expect(brief.actions[0]).toEqual({ id: "scan-effects", label: "Search the effects credits" });
    expect(brief).not.toHaveProperty("acceptedAnswer");
    expect((await GET(new Request(url + "missing"), context("missing"))).status).toBe(404);
  });

  it("validates bounded input on the deduction endpoint", async () => {
    const send = (body: object) => POST(new Request(url + flagshipMissionId + "/deduction", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
    }), context(flagshipMissionId));
    const partial = await send({ theory: "scale models", evidenceIds: [], observation: "" });
    expect(partial.status).toBe(200);
    expect(await partial.json()).toMatchObject({ outcome: "partial-no-evidence" });
    const invalid = await send({ theory: "x".repeat(9000) });
    expect(invalid.status).toBe(400);
    expect(await invalid.json()).toMatchObject({ kind: "invalid" });
  });
});
