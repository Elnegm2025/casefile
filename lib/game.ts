import { utcDate } from "./cases";
import type { Mode } from "./contracts";

export const maxScore = 1000;
export const hintCost = 200;

export interface Attempt {
  caseId: string;
  selected: number;
  correct: boolean;
  hints: number;
  score: number;
  playedOn: string;
}

type ActiveInvestigation = { evidence: number; seen: number[]; selected: number | null; hints: number };
export type GameState =
  | { stage: "briefing" }
  | ({ stage: "evidence" } & ActiveInvestigation)
  | ({ stage: "answer" } & ActiveInvestigation)
  | { stage: "reveal"; result: Attempt }
  | { stage: "results"; result: Attempt };

export type GameAction =
  | { type: "start" | "answer" | "back" | "hint" | "results" }
  | { type: "inspect" | "select"; index: number }
  | { type: "restore"; result: Attempt }
  | { type: "submit"; caseId: string; correctIndex: number; playedOn: string };

export const initialState: GameState = { stage: "briefing" };

export function uploadDatesSealed(mode: Mode, stage: GameState["stage"]) {
  return mode === "archaeology" && stage !== "reveal" && stage !== "results";
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  if (action.type === "restore" && state.stage === "briefing") return { stage: "results", result: action.result };
  if (state.stage === "briefing") return action.type === "start" ?
    { stage: "evidence", evidence: 0, seen: [0], selected: null, hints: 0 } : state;
  if (state.stage === "reveal" || state.stage === "results") {
    return action.type === "results" ? { ...state, stage: "results" } : state;
  }
  if (action.type === "hint") return { ...state, hints: Math.min(state.hints + 1, 2) };
  if (state.stage === "evidence") {
    if (action.type === "inspect" && Number.isInteger(action.index) && action.index >= 0 && action.index < 3) {
      return { ...state, evidence: action.index, seen: [...new Set([...state.seen, action.index])] };
    }
    return action.type === "answer" ? { ...state, stage: "answer" } : state;
  }
  if (action.type === "back") return { ...state, stage: "evidence" };
  if (action.type === "select" && Number.isInteger(action.index) && action.index >= 0 && action.index < 4) {
    return { ...state, selected: action.index };
  }
  if (action.type === "submit" && state.selected !== null) {
    const correct = state.selected === action.correctIndex;
    return { stage: "reveal", result: { caseId: action.caseId, playedOn: action.playedOn,
      selected: state.selected, hints: state.hints, correct, score: correct ? maxScore - state.hints * hintCost : 0 } };
  }
  return state;
}

export const storageKey = "casefile.attempts.v1";

export function readAttempts(storage: Pick<Storage, "getItem">): Attempt[] {
  try {
    const rows: unknown = JSON.parse(storage.getItem(storageKey) ?? "[]");
    return Array.isArray(rows) ? rows.filter((row): row is Attempt =>
      typeof row?.caseId === "string" && typeof row.playedOn === "string" && /^\d{4}-\d{2}-\d{2}$/.test(row.playedOn) &&
      Number.isInteger(row.selected) && row.selected >= 0 && row.selected <= 3 &&
      Number.isInteger(row.hints) && row.hints >= 0 && row.hints <= 2 &&
      typeof row.correct === "boolean" && row.score === (row.correct ? maxScore - row.hints * hintCost : 0)) : [];
  } catch { return []; }
}

export function recordAttempt(attempts: Attempt[], result: Attempt): Attempt[] {
  return attempts.some((row) => row.caseId === result.caseId) ? attempts : [...attempts, result];
}

export function currentStreak(attempts: Attempt[], now = new Date()) {
  const days = new Set(attempts.map((row) => row.playedOn));
  const cursor = new Date(now);
  if (!days.has(utcDate(cursor))) cursor.setUTCDate(cursor.getUTCDate() - 1);
  let streak = 0;
  while (days.has(utcDate(cursor))) {
    streak++;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  return streak;
}
