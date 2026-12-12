"use client";

import { useSyncExternalStore } from "react";
import type { PlayerProfile } from "@/lib/contracts/index";
import { applyLessonAttempt, initialAcademy, type AcademyProgress } from "@/lib/mastery/progress";
import type { Attempt } from "./progress";

export type Draft = { active: number; pins: readonly string[]; choice: string; order: readonly string[]; hints: readonly string[]; guessing: boolean };
type PlayerState = { profile: PlayerProfile | null; started: boolean; activeId: string | null; drafts: Record<string, Draft>; attempts: readonly Attempt[]; academy: AcademyProgress };
const key = "casefile.v2.player";
const event = "casefile-v2-change";
const initial: PlayerState = { profile: null, started: false, activeId: null, drafts: {}, attempts: [], academy: initialAcademy };
let cachedRaw: string | null = null;
let cached = initial;
const serverState = () => initial;

function read(): PlayerState {
  let raw;
  try { raw = localStorage.getItem(key); } catch { return cached; }
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    try { cached = raw ? { ...initial, ...JSON.parse(raw) } : initial; } catch { cached = initial; }
  }
  return cached;
}

function subscribe(notify: () => void) {
  window.addEventListener(event, notify);
  window.addEventListener("storage", notify);
  return () => {
    window.removeEventListener(event, notify);
    window.removeEventListener("storage", notify);
  };
}

function update(change: (state: PlayerState) => PlayerState) {
  cached = change(read());
  cachedRaw = JSON.stringify(cached);
  try { localStorage.setItem(key, cachedRaw); } catch {}
  window.dispatchEvent(new Event(event));
}

export const usePlayer = () => useSyncExternalStore(subscribe, read, serverState);
export const usePlayerReady = () => useSyncExternalStore(subscribe, () => true, () => false);
export const saveProfile = (profile: PlayerProfile | null) => update((state) => ({ ...state, profile, started: true }));
export const saveDraft = (id: string, draft: Draft) =>
  update((state) => ({ ...state, activeId: id, drafts: { ...state.drafts, [id]: draft } }));

export const saveActiveLesson = (id: string | null) => update((state) => ({ ...state, academy: { ...state.academy, activeLessonId: id } }));
export const saveDailyTarget = (target: number) => update((state) => ({ ...state, academy: { ...state.academy, dailyTarget: target } }));
export const recordLessonAttempt = (...args: Parameters<typeof applyLessonAttempt> extends [AcademyProgress, ...infer Tail] ? Tail : never) =>
  update((state) => ({ ...state, academy: applyLessonAttempt(state.academy, ...args) }));

export function recordCompletion(attempt: Attempt) {
  update((state) => {
    const drafts = { ...state.drafts };
    delete drafts[attempt.caseId];
    return { ...state, started: true, drafts, activeId: state.activeId === attempt.caseId ? null : state.activeId,
      attempts: state.attempts.some((previous) => previous.caseId === attempt.caseId) ? state.attempts : [...state.attempts, attempt] };
  });
}
