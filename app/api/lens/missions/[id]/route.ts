import { getMissionBrief } from "../../../../../lib/missions";

export async function GET(_request: Request, { params }: RouteContext<"/api/lens/missions/[id]">) {
  const { id } = await params;
  const brief = getMissionBrief(id);
  return brief ? Response.json(brief) : Response.json({ kind: "invalid", message: "Unknown mission." }, { status: 404 });
}
