"use server";

import { resolveDeduction, type Deduction } from "@/lib/game/investigation";
import { caseStore } from "../store";

export async function requestHint(id: string, index: number) {
  const entry = await caseStore.get(id);
  return Number.isInteger(index) && index >= 0 ? entry?.hints[index] ?? null : null;
}

export async function submitDeduction(id: string, deduction: Deduction) {
  const entry = await caseStore.get(id);
  return entry && deduction && typeof deduction === "object" ? resolveDeduction(entry, deduction) : null;
}
