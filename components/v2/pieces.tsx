"use client";

import Link from "next/link";
import { ArrowUpRight, Fingerprint } from "@phosphor-icons/react";
import type { Mechanic } from "@/lib/contracts/index";
import type { CaseSummary } from "@/lib/game/investigation";
import { Poster } from "./art";

export { Poster } from "./art";

export const names: Record<Mechanic, string> = {
  "connect-the-dots": "Connect the Dots", "eagle-eye": "Eagle Eye", "odd-one-out": "Odd One Out",
  "time-warp": "Time Warp", "where-in-the-world": "Where in the World?",
};

export function Mark() {
  return <Link href="/play" className="v2-mark" aria-label="CASEFILE case desk"><Fingerprint weight="bold" size={26} /> CASEFILE<span>.</span></Link>;
}


export function CaseCard({ entry }: { entry: CaseSummary }) {
  return <Link className="v2-case-card" href={`/play/cases/${entry.id}`}>
    <Poster entry={entry} />
    <span className="v2-card-caption">
      <span><small>{names[entry.mechanic]} · {entry.difficulty}</small><strong>{entry.title}</strong></span>
      <ArrowUpRight size={19} />
    </span>
  </Link>;
}

export function readable(value: string) {
  return value.replaceAll("-", " ").replace(/^./, (first) => first.toUpperCase());
}
