import { io } from "next/cache";
import { Suspense } from "react";
import { Desk } from "@/components/v2/desk";
import { starterChapter } from "@/lib/academy/chapter";
import { caseSummary, investigationForPlay } from "@/lib/game/investigation";
import { caseStore } from "./store";

export default function Play() {
  return <Suspense fallback={<main className="v2 v2-loading"><p role="status">Opening Detective Academy…</p></main>}><Library /></Suspense>;
}

async function Library() {
  await io();
  const cases = await caseStore.list();
  const trainingCases = starterChapter.lessons.flatMap(({ challenge }) => {
    const entry = challenge.kind === "case" && cases.find(({ id }) => id === challenge.id);
    return entry ? [investigationForPlay(entry)] : [];
  });
  return <Desk cases={cases.map(caseSummary)} trainingCases={trainingCases} />;
}
