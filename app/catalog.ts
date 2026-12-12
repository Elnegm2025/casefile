import "server-only";
import { ClockCounterClockwise, Globe, LinkSimple } from "@phosphor-icons/react/ssr";
import records from "@/data/cases/index.json";
import type { Case, Mode } from "@/lib/contracts";

export const catalog = [...records as Case[]].sort((a, b) => b.releaseDate.localeCompare(a.releaseDate));

const modes = [
  { mode: "where-in-the-world", detail: "Identify the landmark in three clips.", icon: Globe },
  { mode: "common-thread", detail: "Find what three unexpected clips share.", icon: LinkSimple },
  { mode: "archaeology", detail: "Reconstruct the order of three online posts.", icon: ClockCounterClockwise },
] satisfies { mode: Mode; detail: string; icon: typeof Globe }[];

export const modeCards = modes.map((item) => ({ ...item, entry: catalog.find((entry) => entry.mode === item.mode) }));
