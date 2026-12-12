import { Fingerprint } from "@phosphor-icons/react/ssr";
import type { CSSProperties } from "react";
import type { Case } from "@/lib/contracts";

const coverPalettes: Record<string, readonly [string, string]> = {
  "blue-hour-crossing": ["#919fae", "#575c62"],
  "light-above-the-roofs": ["#7ea5b3", "#3d403e"],
  "arches-after-dark": ["#281611", "#3d2616"],
  "loop-in-motion": ["#3c3a35", "#a9ab97"],
  "three-views-of-the-thames": ["#87a4b5", "#a38e68"],
};

export function CaseCover({ entry, className, mark = false }: { entry: Case; className: string; mark?: boolean }) {
  const [light, dark] = coverPalettes[entry.id] ?? ["#aea69a", "#65635f"];
  return <div className={`case-cover ${className}`} aria-hidden="true"
    style={{ "--cover-light": light, "--cover-dark": dark } as CSSProperties}>
    {mark && <Fingerprint className="cover-mark" weight="thin" />}
  </div>;
}

export function CaseTheme({ entry }: { entry?: Case }) {
  return entry ? <CaseCover entry={entry} className="cover-theme" /> : null;
}
