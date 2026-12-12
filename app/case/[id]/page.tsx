import { notFound } from "next/navigation";
import records from "@/data/cases/index.json";
import type { Case } from "@/lib/contracts";
import { Investigation } from "./investigation";

const cases = records as Case[];

export function generateStaticParams() {
  return cases.length ? cases.map(({ id }) => ({ id })) : [{ id: "_empty" }];
}

export default async function Page({ params }: PageProps<"/case/[id]">) {
  const { id } = await params;
  const entry = cases.find((item) => item.id === id);
  if (!entry) notFound();
  return <Investigation dossier={entry} />;
}
