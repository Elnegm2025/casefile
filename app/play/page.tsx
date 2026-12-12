import { Desk } from "@/components/v2/desk";
import { caseSummary } from "@/lib/game/investigation";
import { caseStore } from "./store";

export default async function Play() {
  const cases = await caseStore.list();
  return <Desk cases={cases.map(caseSummary)} />;
}
