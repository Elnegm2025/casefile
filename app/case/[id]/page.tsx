import { notFound } from "next/navigation";
import { catalog } from "../../catalog";
import { CaseCover, CaseTheme } from "../../case-cover";
import { Investigation } from "./investigation";

export function generateStaticParams() {
  return catalog.length ? catalog.map(({ id }) => ({ id })) : [{ id: "_empty" }];
}

export default async function Page({ params }: PageProps<"/case/[id]">) {
  const { id } = await params;
  const entry = catalog.find((item) => item.id === id);
  if (!entry) notFound();
  return <><CaseTheme entry={entry} /><Investigation dossier={entry} poster={<CaseCover entry={entry} className="brief-poster" mark />} /></>;
}
