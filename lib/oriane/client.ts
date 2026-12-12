import "server-only";
import { orianeMode, OrianeReplayMiss, rawRequestKey, readRecording, reserveRecording, writeRecording,
  type RawRecording } from "./cache";
import type { components, operations } from "./schema";

export type SearchBody = components["schemas"]["SearchContentsRequest.Body"];
export type Content = components["schemas"]["SearchContentsResponse.BasicResult.Body"];
export type FullContent = components["schemas"]["SearchContentsResponse.FullResult.Body"];
export type Projection = "basic" | "default" | "full";
type SearchResponse = operations["searchContents"]["responses"][200]["content"]["application/json"];
type Price = components["schemas"]["GetWalletPricingResponse.Body"];
type PricingResponse = operations["getWalletPricing"]["responses"][200]["content"]["application/json"];
type AssetResponse = operations["createAsset"]["responses"][201]["content"]["application/json"];

const base = "https://connect.oriane.xyz";
const maxRows = 20;

export class OrianeTimeoutError extends Error {}

function addUsage(total: number | null, credits: number | undefined) {
  return total !== null && typeof credits === "number" && Number.isSafeInteger(credits) && credits >= 0 ? total + credits : null;
}

export class Oriane {
  private readonly key?: string;
  private readonly mode = orianeMode();
  private prices?: Price[];
  private reserved = 0;
  private requests = 0;
  private reported: number | null = 0;
  private assetsReported: number | null = 0;
  private requestIds: string[] = [];

  constructor(private readonly budget = 60, private readonly signal?: AbortSignal) {
    const key = process.env.ORIANE_API_KEY?.trim();
    if (this.mode === "live" && !key) throw new Error("Set ORIANE_API_KEY in the server environment.");
    if (!Number.isSafeInteger(budget) || budget < 1 || budget > 200) {
      throw new Error("Credit budget must be between 1 and 200.");
    }
    this.key = key;
  }

  private async request<T>(path: string, body?: unknown): Promise<T> {
    if (this.mode === "replay") throw new OrianeReplayMiss();
    if (!this.key) throw new Error("Set ORIANE_API_KEY in the server environment.");
    const attempts = body === undefined ? 2 : 1;
    for (let attempt = 0; attempt < attempts; attempt++) {
      if (this.requests >= 8) throw new Error("Oriane request cap reached.");
      this.requests++;
      let response: Response;
      const timeout = AbortSignal.timeout(path.includes("sort=visualSimilarity") ? 35000 : 12000);
      const signal = this.signal ? AbortSignal.any([this.signal, timeout]) : timeout;
      try {
        response = await fetch(base + path, {
          method: body === undefined ? "GET" : "POST",
          headers: { Authorization: `Bearer ${this.key}`, "Content-Type": "application/json" },
          body: body === undefined ? undefined : JSON.stringify(body),
          signal,
          redirect: "error",
          cache: "no-store",
        });
      } catch {
        if (signal.aborted) throw new OrianeTimeoutError("Oriane request timed out.");
        if (attempt + 1 === attempts) throw new Error("Oriane network request timed out or failed.");
        await new Promise((resolve) => setTimeout(resolve, 500));
        continue;
      }
      if (response.ok) {
        try {
          return await response.json() as T;
        } catch (error) {
          if (signal.aborted) throw new OrianeTimeoutError("Oriane response timed out.");
          throw error;
        }
      }
      if (attempt + 1 < attempts && [500, 502, 503, 504].includes(response.status)) {
        await new Promise((resolve) => setTimeout(resolve, 500));
        continue;
      }
      throw new Error(`Oriane ${path.split("?")[0]} returned HTTP ${response.status}.`);
    }
    throw new Error("Oriane request failed.");
  }

  private async reserve(reason: Price["reason"], unit: Price["unit"], quantity: number) {
    this.prices ??= (await this.request<PricingResponse>("/rest/wallet/pricing")).data;
    const price = this.prices.find((row) => row.reason === reason && row.unit === unit)?.credits;
    if (!price || !Number.isSafeInteger(price) || price < 1) throw new Error("Oriane unit price unavailable.");
    if (this.reserved + price * quantity > this.budget) throw new Error("Oriane credit cap would be exceeded.");
    if (this.mode === "record") reserveRecording(price * quantity);
    this.reserved += price * quantity;
  }

  private async paid<T extends { metadata?: { creditsConsumed?: number } }>(
    path: string, body: unknown, reason: Price["reason"], unit: Price["unit"], quantity: number, validate: (result: T) => void,
  ) {
    const key = rawRequestKey(path, body);
    if (this.mode !== "live") {
      const entry = await readRecording<RawRecording<T>>("requests", key);
      if (entry) {
        validate(entry.response);
        return { result: entry.response, replay: true };
      }
      if (this.mode === "replay") throw new OrianeReplayMiss();
    }
    await this.reserve(reason, unit, quantity);
    const result = await this.request<T>(path, body);
    validate(result);
    if (this.mode === "record") {
      await writeRecording("requests", key, {
        path, body, fetchedAt: new Date().toISOString(),
        creditsCharged: addUsage(0, result.metadata?.creditsConsumed), response: result,
      } satisfies RawRecording<T>);
    }
    return { result, replay: false };
  }

  async textAsset(text: string) {
    if (!text.trim() || text.length > 300) throw new Error("Provide a visual description up to 300 characters.");
    const { result, replay } = await this.paid<AssetResponse>("/rest/assets", { type: "text", text }, "create_asset", "call", 1,
      (response) => { if (!response.data?.id) throw new Error("Unexpected Oriane asset response."); });
    this.assetsReported = addUsage(this.assetsReported, replay ? 0 : result.metadata?.creditsConsumed);
    if (result.metadata?.requestId) this.requestIds.push(result.metadata.requestId);
    return result.data.id;
  }

  async search(body: SearchBody, limit = 12, projection: Projection = "basic", sort = "visualSimilarity:desc") {
    if (!Number.isInteger(limit) || limit < 1 || limit > maxRows) throw new Error("Search limit must be 1–20.");
    const query = new URLSearchParams({ projection, limit: String(limit), sort });
    const { result, replay } = await this.paid<SearchResponse>(`/rest/contents/search?${query}`, body,
      `search_contents_${projection}`, "row", limit, (response) => {
        if (!Array.isArray(response.data?.results) || response.data.results.length > limit) {
          throw new Error("Unexpected Oriane search response.");
        }
      });
    this.reported = addUsage(this.reported, replay ? 0 : result.metadata?.creditsConsumed);
    if (result.metadata?.requestId) this.requestIds.push(result.metadata.requestId);
    return result;
  }

  get searchUsage() {
    return { reportedCredits: this.reported, reservedCredits: this.reserved, requestIds: [...this.requestIds] };
  }

  get totalUsage() {
    return { ...this.searchUsage, reportedCredits: addUsage(this.reported, this.assetsReported ?? undefined) };
  }
}
