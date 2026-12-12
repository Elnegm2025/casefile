import { randomUUID } from "node:crypto";
import { isIP } from "node:net";
import { NextRequest, NextResponse } from "next/server";
import { getMission, getWarmSearch } from "../../../../lib/missions";
import { resolveQuery } from "../../../../lib/lens/query";
import { readJson } from "../../../../lib/lens/read-json";
import { createLensService, LensFailure } from "../../../../lib/lens/service";
import { LensStore, memoryDocuments } from "../../../../lib/lens/store";
import { requestBudget, searchOriane } from "../../../../lib/lens/upstream";
import { privateBlobDocuments } from "../../../../lib/store/blob";

export const maxDuration = 60;

const blob = privateBlobDocuments();
const local = process.env.NODE_ENV === "development" && !process.env.VERCEL;
const localVerification = !process.env.VERCEL && process.env.CASEFILE_LENS_LOCAL_VERIFY === "1";
const liveEnabled = process.env.CASEFILE_LENS_LIVE !== "0" && !!process.env.ORIANE_API_KEY?.trim() && (!!blob || local);
const store = new LensStore(blob ?? memoryDocuments(), { visitor: 232, global: 1160 });
const search = createLensService({
  store,
  upstream: searchOriane, warm: getWarmSearch, reservation: requestBudget, liveEnabled,
});
const verificationSearch = createLensService({
  store: new LensStore(memoryDocuments(), { visitor: 50, global: 50 }),
  upstream: (input) => searchOriane(input, 1, 50), warm: getWarmSearch, reservation: 50,
  liveEnabled: localVerification && process.env.CASEFILE_LENS_LIVE !== "0" && !!process.env.ORIANE_API_KEY?.trim(),
});
const cookieName = "casefile_lens_visitor";
const cookieValue = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;
const options = (status: number) => ({ status, headers: { "Cache-Control": "no-store" } });

export async function POST(request: NextRequest) {
  const input = resolveQuery(await readJson(request, 1024), getMission);
  if (!input) return NextResponse.json({ kind: "invalid", message: "Choose a mission action or enter a valid Lens query (3–120 characters)." }, options(400));
  const verifyLocally = localVerification && ["localhost", "127.0.0.1", "[::1]"].includes(request.nextUrl.hostname);
  if (verifyLocally && input.mode === "visual" && !getWarmSearch(input)) {
    return NextResponse.json({ kind: "invalid", message: "Local verification allows one free text search." }, options(400));
  }
  const previous = request.cookies.get(cookieName)?.value ?? "";
  const visitor = cookieValue.test(previous) ? previous : randomUUID();
  const forwarded = process.env.VERCEL ? request.headers.get("x-vercel-forwarded-for")?.trim() : undefined;
  const ip = forwarded && isIP(forwarded) ? forwarded : "unavailable";
  let response: NextResponse;
  try {
    response = NextResponse.json(await (verifyLocally ? verificationSearch : search)(input, [visitor, ip]), options(200));
  } catch (error) {
    const failure = error instanceof LensFailure ? error : new LensFailure("upstream", "Lens search is unavailable.");
    const status = { invalid: 400, quota: 429, timeout: 504, upstream: 503 }[failure.kind];
    response = NextResponse.json({ kind: failure.kind, message: failure.message }, options(status));
  }
  if (visitor !== previous) response.cookies.set(cookieName, visitor, {
    path: "/api/lens", httpOnly: true, sameSite: "lax", secure: !(local || verifyLocally), maxAge: 30 * 86_400,
  });
  return response;
}
