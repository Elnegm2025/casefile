import { randomUUID } from "node:crypto";
import { mkdir, readFile, readdir, rename, unlink, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { digest } from "../lens/query";

export type OrianeMode = "replay" | "record" | "live";
export function orianeMode(): OrianeMode {
  const mode = process.env.CASEFILE_ORIANE_MODE;
  if (mode === "replay" || mode === "live" || (mode === "record" && !process.env.VERCEL)) return mode;
  return mode === undefined && process.env.VERCEL_ENV === "production" ? "live" : "replay";
}

export class OrianeReplayMiss extends Error {
  constructor() { super("Not cached — offline replay mode. Try a saved search."); }
}

export const recordBudget = 58;
const processLedger = globalThis as typeof globalThis & { casefileOrianeRecordingCredits?: number };
export class OrianeRecordLimit extends Error {
  constructor() { super("The local Oriane recording credit cap has been reached."); }
}
export function reserveRecording(credits: number) {
  const reserved = processLedger.casefileOrianeRecordingCredits ?? 0;
  if (reserved + credits > recordBudget) throw new OrianeRecordLimit();
  processLedger.casefileOrianeRecordingCredits = reserved + credits;
}

type Group = "lens" | "requests";
type Entry<T> = { fetchedAt: string; creditsCharged: number | null; response: T };
const directory = (group: Group) => {
  const override = process.env.CASEFILE_ORIANE_CACHE_DIR;
  if (override) return join(override, group);
  return group === "lens" ? join(process.cwd(), "data/oriane-cache/lens") : join(process.cwd(), "data/oriane-cache/requests");
};
const filename = (group: Group, key: string) => {
  if (!/^[a-f0-9]{64}$/.test(key)) throw new Error("Invalid Oriane recording key.");
  return join(directory(group), key + ".json");
};

export async function readRecording<T>(group: Group, key: string): Promise<T | undefined> {
  try {
    return JSON.parse(await readFile(filename(group, key), "utf8")) as T;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }
}

export async function writeRecording<T>(group: Group, key: string, value: T) {
  const path = filename(group, key);
  await mkdir(directory(group), { recursive: true });
  const pending = path + "." + randomUUID() + ".tmp";
  try {
    await writeFile(pending, JSON.stringify(value) + "\n");
    await rename(pending, path);
  } finally {
    await unlink(pending).catch(() => undefined);
  }
}

export async function listRecordings(group: Group) {
  const names = await readdir(directory(group)).catch((error: NodeJS.ErrnoException) => {
    if (error.code !== "ENOENT") throw error;
    return [];
  });
  return names.filter((name) => /^[a-f0-9]{64}\.json$/.test(name)).sort().map((name) => name.slice(0, -5));
}

function canonical(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).sort(([a], [b]) => a.localeCompare(b))
      .map(([key, item]) => [key, canonical(item)]));
  }
  return value;
}

export const rawRequestKey = (path: string, body: unknown) =>
  digest(JSON.stringify(["oriane-v1", path, canonical(body)]));

export type RawRecording<T> = Entry<T> & { path: string; body: unknown };
