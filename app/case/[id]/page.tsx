import { notFound } from "next/navigation";
import { catalog } from "../../catalog";
import { CasePhoto, PhotoTheme } from "../../case-photo";
import { Investigation } from "./investigation";

export function generateStaticParams() {
  return catalog.length ? catalog.map(({ id }) => ({ id })) : [{ id: "_empty" }];
}

export default async function Page({ params }: PageProps<"/case/[id]">) {
  const { id } = await params;
  const entry = catalog.find((item) => item.id === id);
  if (!entry) notFound();
  return <><PhotoTheme entry={entry} /><Investigation dossier={entry} poster={<CasePhoto entry={entry} className="brief-poster" priority />} /></>;
}
