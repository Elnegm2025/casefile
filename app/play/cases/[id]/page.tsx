import { notFound } from "next/navigation";
import { Investigation } from "@/components/v2/investigation";
import { investigationForPlay } from "@/lib/game/investigation";
import { caseStore } from "../../store";

export async function generateStaticParams() {
  return (await caseStore.list()).map(({ id }) => ({ id }));
}

export default async function CasePage({ params }: PageProps<"/play/cases/[id]">) {
  const { id } = await params;
  const entry = await caseStore.get(id);
  if (!entry) notFound();
  return <Investigation key={id} entry={investigationForPlay(entry)} />;
}
