import { io } from "next/cache";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Investigation } from "@/components/v2/investigation";
import { caseSeeds } from "@/data/cases/v2";
import { investigationForPlay } from "@/lib/game/investigation";
import { caseStore } from "../../store";

export async function generateStaticParams() {
  return caseSeeds.map(({ id }) => ({ id }));
}

export default function CasePage({ params }: PageProps<"/play/cases/[id]">) {
  return <Suspense fallback={<main className="v2 v2-loading"><p role="status">Opening investigation…</p></main>}><CaseFile params={params} /></Suspense>;
}

async function CaseFile({ params }: Pick<PageProps<"/play/cases/[id]">, "params">) {
  await io();
  const { id } = await params;
  const entry = await caseStore.get(id);
  if (!entry) notFound();
  return <Investigation key={id} entry={investigationForPlay(entry)} />;
}
