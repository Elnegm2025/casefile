import { createHash, timingSafeEqual } from "node:crypto";
import { difficulties, interests, type Difficulty, type Interest } from "../../../../lib/contracts/index";
import { Oriane } from "../../../../lib/oriane/client";
import { orianeMode, OrianeRecordLimit, OrianeReplayMiss } from "../../../../lib/oriane/cache";
import { dailyCreditQuota, generateCase, requestCreditQuota, type GenerationInput, type GenerationPhase } from "../../../../lib/pipeline/generate";
import { BlobCaseStore } from "../../../../lib/store/blob";

export const maxDuration = 60;

const hash = (text: string) => createHash("sha256").update(text).digest();
const respond = (status: number, data: object) => Response.json(data, { status, headers: { "Cache-Control": "no-store" } });

async function readInput(request: Request): Promise<GenerationInput | undefined> {
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json") || !request.body) return;
  const reader = request.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let text = "", size = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 2048) {
        await reader.cancel();
        return;
      }
      text += decoder.decode(value, { stream: true });
    }
    const data: unknown = JSON.parse(text + decoder.decode());
    if (!data || typeof data !== "object" || !("interests" in data) || !("difficulty" in data)) return;
    if (!Array.isArray(data.interests) || data.interests.length < 1 || data.interests.length > interests.length ||
        data.interests.some((item) => !interests.includes(item as Interest)) ||
        !difficulties.includes(data.difficulty as Difficulty)) return;
    return { interests: [...new Set<Interest>(data.interests)], difficulty: data.difficulty as Difficulty };
  } catch {
    return;
  } finally {
    reader.releaseLock();
  }
}

export async function POST(request: Request) {
  const secret = process.env.CASEFILE_ADMIN_TOKEN?.trim();
  const auth = request.headers.get("authorization") ?? "";
  if (!secret || !timingSafeEqual(hash(auth), hash(`Bearer ${secret}`))) {
    return respond(401, { state: "unavailable", reason: "unauthorized" });
  }
  const input = await readInput(request);
  if (!input) return respond(400, { state: "unavailable", reason: "invalid-input" });

  const now = new Date();
  const store = new BlobCaseStore();
  const replay = orianeMode() === "replay";
  let client: Oriane;
  let existing: Awaited<ReturnType<BlobCaseStore["listForGeneration"]>>;
  try {
    client = new Oriane(requestCreditQuota);
    existing = await (replay ? store.list() : store.listForGeneration());
    if (!replay && !await store.reserveGenerationCredits(now, requestCreditQuota, dailyCreditQuota)) {
      return respond(429, { state: "unavailable", reason: "daily-quota" });
    }
  } catch {
    return respond(503, { state: "unavailable", reason: "generation-unavailable" });
  }

  async function run(progress?: (state: GenerationPhase) => void) {
    try {
      const entry = await generateCase(client, input!, existing, now, progress);
      if (entry && replay) return { status: 200, state: "ready", caseId: entry.id, replay: true, usage: client.searchUsage };
      if (!entry || !await store.putIfNew(entry)) {
        return { status: 200, state: "unavailable", reason: "no-new-validated-case", usage: client.searchUsage };
      }
      return { status: 201, state: "ready", caseId: entry.id, usage: client.searchUsage };
    } catch (error) {
      if (error instanceof OrianeReplayMiss) {
        return { status: 404, state: "unavailable", reason: "offline", message: error.message, usage: client.searchUsage };
      }
      if (error instanceof OrianeRecordLimit) {
        return { status: 429, state: "unavailable", reason: "record-quota", message: error.message, usage: client.searchUsage };
      }
      return { status: 503, state: "unavailable", reason: "generation-unavailable", usage: client.searchUsage };
    }
  }

  if (request.headers.get("accept")?.split(",").some((type) => type.trim() === "application/x-ndjson")) {
    const encoder = new TextEncoder();
    let cancelled = false;
    return new Response(new ReadableStream({
      async start(controller) {
        const send = (event: object) => {
          if (!cancelled) controller.enqueue(encoder.encode(JSON.stringify(event) + "\n"));
        };
        send(await run((state) => send({ state })));
        if (!cancelled) controller.close();
      },
      cancel() { cancelled = true; },
    }), { headers: { "Content-Type": "application/x-ndjson", "Cache-Control": "no-store" } });
  }
  const { status, ...payload } = await run();
  return respond(status, payload);
}
