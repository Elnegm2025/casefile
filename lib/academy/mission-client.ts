import { skills, type DeductionResult, type LensError, type LensEvidenceCard, type LensSearchRequest,
  type LensSearchResponse, type MissionBrief, type TheorySubmission } from "../contracts/index";

export const queryLimit = 120;
export const theoryLimit = 160;
export const observationLimit = 500;

type RequestResult<T> = { ok: true; data: T } | { ok: false; error: LensError };
const kinds: readonly LensError["kind"][] = ["quota", "timeout", "upstream", "invalid", "offline"];
const outcomes: readonly DeductionResult["outcome"][] = ["full", "partial-no-evidence", "wrong-with-relevant-evidence", "wrong"];

function object(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isEvidence(value: unknown): value is LensEvidenceCard {
  return object(value) && typeof value.orianeId === "string" && typeof value.platformId === "string" &&
    (value.platform === "youtube" || value.platform === "tiktok" || value.platform === "instagram") &&
    typeof value.creator === "string" && (value.views === null || typeof value.views === "number") && typeof value.publishedAt === "string" &&
    typeof value.url === "string" && [value.title, value.caption, value.thumbnailUrl, value.playbackUrl].every((field) =>
      field === null || typeof field === "string") &&
    [value.ocr, value.transcript].every((field) => Array.isArray(field) && field.every((excerpt) => object(excerpt) &&
      typeof excerpt.text === "string" && (excerpt.timestampSeconds === null || typeof excerpt.timestampSeconds === "number"))) &&
    Array.isArray(value.frames) && value.frames.every((frame) => object(frame) && typeof frame.url === "string" &&
      typeof frame.timestampSeconds === "number" && Array.isArray(frame.ocr) && frame.ocr.every((text) => typeof text === "string"));
}

function isBrief(value: unknown): value is MissionBrief {
  return object(value) && typeof value.id === "string" && typeof value.title === "string" &&
    typeof value.briefing === "string" && typeof value.question === "string" && skills.some((skill) => skill === value.skill) &&
    isEvidence(value.initialEvidence) && Array.isArray(value.actions) && value.actions.every((action) =>
      object(action) && typeof action.id === "string" && typeof action.label === "string");
}

function isSearch(value: unknown): value is LensSearchResponse {
  return object(value) && typeof value.query === "string" && (value.mode === "text" || value.mode === "visual") &&
    ((value.source === "live" && (value.creditsEstimated === undefined || typeof value.creditsEstimated === "boolean")) ||
      (value.source === "cache" && typeof value.cachedAt === "string" && (value.replay === undefined || value.replay === true))) &&
    typeof value.creditsCharged === "number" && typeof value.remainingQuota === "number" &&
    Array.isArray(value.results) && value.results.every(isEvidence);
}

function isDeduction(value: unknown): value is DeductionResult {
  return object(value) && outcomes.some((outcome) => outcome === value.outcome) && typeof value.feedback === "string" &&
    Array.isArray(value.evidenceVerdicts) && value.evidenceVerdicts.every((verdict) => object(verdict) &&
      typeof verdict.orianeId === "string" && typeof verdict.feedback === "string" &&
      ["supporting", "irrelevant", "unverified"].includes(String(verdict.status))) &&
    Array.isArray(value.skillAwards) && value.skillAwards.every((award) => object(award) &&
      skills.some((skill) => skill === award.skill) && typeof award.points === "number");
}

function errorFrom(value: unknown, status: number): LensError {
  const kind = object(value) ? kinds.find((name) => name === value.kind) : undefined;
  if (kind && object(value) && typeof value.message === "string") return { kind, message: value.message };
  if (status === 429) return { kind: "quota", message: "The Lens search allowance has been reached. Try again later." };
  if (status === 408 || status === 504) return { kind: "timeout", message: "The request took too long. Your evidence hasn’t changed." };
  if (status === 400 || status === 422) return { kind: "invalid", message: "Check the request and try a different lead." };
  return { kind: "upstream", message: status === 404 ? "The mission service is not available in this build."
    : "The service couldn’t finish the request. Try again." };
}

async function request<T>(path: string, verify: (value: unknown) => value is T, signal: AbortSignal,
  body?: object): Promise<RequestResult<T>> {
  try {
    const response = await fetch(path, { signal,
      ...(body ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : {}),
    });
    const payload: unknown = await response.json().catch(() => null);
    if (response.ok && verify(payload)) return { ok: true, data: payload };
    return { ok: false, error: errorFrom(object(payload) && "error" in payload ? payload.error : payload, response.status) };
  } catch {
    return { ok: false, error: errorFrom(null, 0) };
  }
}

export const fetchMission = (id: string, signal: AbortSignal) =>
  request(`/api/lens/missions/${encodeURIComponent(id)}`, isBrief, signal);

export const searchLens = (input: LensSearchRequest, signal: AbortSignal) =>
  request("/api/lens/search", isSearch, signal, input);

export const submitTheory = (id: string, input: TheorySubmission, signal: AbortSignal) =>
  request(`/api/lens/missions/${encodeURIComponent(id)}/deduction`, isDeduction, signal, input);
