"use client";

import Link from "next/link";
import { ArrowUpRight, CompassRose, Eye, Fingerprint, Hourglass, Intersect, PuzzlePiece } from "@phosphor-icons/react";
import type { CSSProperties } from "react";
import type { Mechanic } from "@/lib/contracts/index";
import type { CaseSummary } from "@/lib/game/investigation";

export const names: Record<Mechanic, string> = {
  "connect-the-dots": "Connect the Dots", "eagle-eye": "Eagle Eye", "odd-one-out": "Odd One Out",
  "time-warp": "Time Warp", "where-in-the-world": "Where in the World?",
};
const glyphs = {
  "connect-the-dots": Intersect, "eagle-eye": Eye, "odd-one-out": PuzzlePiece, "time-warp": Hourglass,
  "where-in-the-world": CompassRose,
};
const inks = {
  "connect-the-dots": ["#f6a7b5", "#e96449"], "eagle-eye": ["#ffb789", "#f17836"],
  "odd-one-out": ["#ffe784", "#f2984d"], "time-warp": ["#d4f6a2", "#7ecf9a"],
  "where-in-the-world": ["#bdd8ff", "#739cfc"],
};

export function Mark() {
  return <Link href="/play" className="v2-mark" aria-label="CASEFILE case desk"><Fingerprint weight="bold" size={26} /> CASEFILE<span>.</span></Link>;
}

export function Poster({ entry, landing = false }: { entry?: CaseSummary; landing?: boolean }) {
  const mechanic = entry?.mechanic ?? "connect-the-dots";
  const Ink = glyphs[mechanic];
  const [light, dark] = inks[mechanic];
  const style = { "--ink-light": light, "--ink-dark": dark, "--source-light": entry?.theme.palette.light ?? light,
    "--source-tint": entry?.theme.palette.dark ?? "#5e302c" } as CSSProperties;
  return <div className={`v2-poster ${landing ? "v2-poster-landing" : ""}`} style={style} aria-hidden="true">
    <span className="v2-poster-grid" />
    <span className="v2-poster-orbit" />
    <span className="v2-poster-icon">{landing ? <Fingerprint weight="thin" /> : <Ink weight="duotone" />}</span>
    <span className="v2-poster-stamp">{landing ? "C/F" : "CF"}</span>
    <span className="v2-poster-code">{landing ? "FIELD DIVISION" : names[mechanic].toUpperCase()}</span>
  </div>;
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
