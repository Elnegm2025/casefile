import type { CaseV2, EvidenceItem } from "@/lib/contracts/index";

export const exhibitLabel = (index: number) => `Exhibit ${String(index + 1).padStart(2, "0")}`;

export function caseSummary(entry: CaseV2) {
  const { id, title, briefing, mechanic, interests, difficulty, theme, releaseDate } = entry;
  return { id, title, briefing, mechanic, interests, difficulty, theme: { palette: theme.palette }, releaseDate };
}

export type CaseSummary = ReturnType<typeof caseSummary>;

function evidenceForPlay(caseId: string, item: EvidenceItem, index: number) {
  const visible = <K extends keyof EvidenceItem["revealStage"]>(key: K) =>
    item.revealStage[key] !== "reveal" ? item[key] : undefined;
  return {
    key: `exhibit-${index + 1}`,
    clue: visible("clue"),
    thumbnailUrl: visible("thumbnailUrl") ? `/play/evidence/${encodeURIComponent(caseId)}/${index + 1}` : null,
    platform: visible("platform"),
    playbackUrl: visible("playbackUrl"),
    cueSeconds: visible("cueSeconds"),
  };
}

export function investigationForPlay(entry: CaseV2) {
  const options = entry.mechanic === "time-warp" ? [] : [...entry.distractors, entry.answer]
    .sort((a, b) => a.localeCompare(b, "en"));
  return { ...caseSummary(entry), question: entry.question, hintCount: entry.hints.length, options,
    evidence: entry.evidence.map((item, index) => evidenceForPlay(entry.id, item, index)) };
}

export type InvestigationCase = ReturnType<typeof investigationForPlay>;
export type Deduction = { choice: string } | { order: readonly string[] };

export function resolveDeduction(entry: CaseV2, deduction: Deduction) {
  const playable = investigationForPlay(entry);
  let correct;
  if (entry.mechanic === "time-warp") {
    if (!("order" in deduction) || !Array.isArray(deduction.order) ||
      deduction.order.length !== playable.evidence.length || new Set(deduction.order).size !== deduction.order.length ||
      !deduction.order.every((key) => playable.evidence.some((item) => item.key === key))) return null;
    correct = entry.answerOrder.every((id, index) =>
      playable.evidence[entry.evidence.findIndex((item) => item.orianeId === id)]?.key === deduction.order[index]);
  } else {
    if (!("choice" in deduction) || !playable.options.includes(deduction.choice)) return null;
    correct = deduction.choice === entry.answer;
  }
  return {
    correct, answer: entry.answer, summary: entry.explanations.summary, verificationUrl: entry.verificationUrl,
    evidence: entry.evidence.map((item) => ({ ...item, explanation: entry.explanations.byEvidenceId[item.orianeId] ?? item.connectionToAnswer })),
  };
}

export type Resolution = NonNullable<ReturnType<typeof resolveDeduction>>;

export function moveExhibit<T>(entries: readonly T[], from: number, to: number): T[] {
  const next = [...entries];
  if (from === to || from < 0 || to < 0 || from >= next.length || to >= next.length) return next;
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}
