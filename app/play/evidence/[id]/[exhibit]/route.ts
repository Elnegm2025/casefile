import { caseStore } from "../../../store";

export async function GET(_request: Request, { params }: RouteContext<"/play/evidence/[id]/[exhibit]">) {
  const { id, exhibit } = await params;
  if (!/^[1-9]\d*$/.test(exhibit)) return new Response(null, { status: 404 });
  const item = (await caseStore.get(id))?.evidence[Number(exhibit) - 1];
  if (!item?.thumbnailUrl || item.revealStage.thumbnailUrl === "reveal") return new Response(null, { status: 404 });
  try {
    const url = new URL(item.thumbnailUrl);
    if (url.origin !== "https://social-catalog-static.oriane.xyz") return new Response(null, { status: 404 });
    const upstream = await fetch(url, { redirect: "error", signal: AbortSignal.timeout(5000), cache: "force-cache" });
    const type = upstream.headers.get("content-type")?.split(";")[0];
    if (!upstream.ok || !upstream.body || !type || !["image/webp", "image/jpeg", "image/png", "image/avif"].includes(type)) {
      return new Response(null, { status: 502 });
    }
    return new Response(upstream.body, {
      headers: { "Content-Type": type, "Cache-Control": "public, s-maxage=3600", "X-Content-Type-Options": "nosniff" },
    });
  } catch {
    return new Response(null, { status: 502 });
  }
}
