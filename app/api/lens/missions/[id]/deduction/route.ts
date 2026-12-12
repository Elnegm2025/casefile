import { readJson } from "../../../../../../lib/lens/read-json";
import { getMission } from "../../../../../../lib/missions";
import { validateDeduction } from "../../../../../../lib/missions/deduction";

const headers = { "Cache-Control": "no-store" };

export async function POST(request: Request, { params }: RouteContext<"/api/lens/missions/[id]/deduction">) {
  const { id } = await params;
  if (!getMission(id)) return Response.json({ kind: "invalid", message: "Unknown mission." }, { status: 404, headers });
  const result = validateDeduction(id, await readJson(request, 8192));
  return result ? Response.json(result, { headers }) : Response.json({ kind: "invalid", message: "Enter a theory and a valid evidence selection." }, { status: 400, headers });
}
