import type { LensEvidenceCard } from "../contracts/lens";
import type { BlobDocuments } from "../store/blob";
import { digest, type LensQuery } from "./query";

export type CachedSearch = LensQuery & {
  cachedAt: string;
  results: readonly LensEvidenceCard[];
  originalCreditsCharged?: number;
  originalCreditsEstimated?: boolean;
};
export const lensCachePrefix = "casefile/v3/lens/cache/";
export type Limits = { visitor: number; global: number };
type Visitor = readonly [cookie: string, ip: string];
type Ledger = { total: number; visitors: Record<string, number> };
const prefix = "casefile/v3/lens";
const day = (now: Date) => now.toISOString().slice(0, 10);
const keys = ([cookie, ip]: Visitor) => [digest(`cookie:${cookie}`), digest(`ip:${ip}`)];
const empty = (): Ledger => ({ total: 0, visitors: {} });
const cacheLifetimeMs = 7 * 86_400_000;
const leaseMs = 70_000;

export function memoryDocuments(capacity = 512): BlobDocuments {
  let version = 0;
  const data = new Map<string, { etag: string; data: unknown }>();
  return {
    async read<T>(path: string) {
      return structuredClone(data.get(path) ?? null) as { etag: string; data: T } | null;
    },
    async write(path, value, etag) {
      if ((data.get(path)?.etag ?? null) !== etag) return false;
      if (!data.has(path) && data.size >= capacity) {
        const victim = [...data.keys()].find((key) => key.includes("/cache/") || key.includes("/locks/"));
        if (!victim) throw new Error("Lens memory store is full.");
        data.delete(victim);
      }
      data.set(path, { etag: String(++version), data: structuredClone(value) });
      return true;
    },
  };
}

export class LensStore {
  constructor(private readonly docs: BlobDocuments, private readonly limits: Limits) {}

  async cache(key: string, now: Date, allowStale = false) {
    const entry = (await this.docs.read<CachedSearch>(`${lensCachePrefix}${key}.json`))?.data;
    if (entry && (allowStale || now.getTime() - Date.parse(entry.cachedAt) < cacheLifetimeMs)) return entry;
  }

  async save(key: string, entry: CachedSearch) {
    const path = `${lensCachePrefix}${key}.json`;
    const prior = await this.docs.read(path);
    if (!await this.docs.write(path, entry, prior?.etag ?? null)) throw new Error("Lens cache changed.");
  }

  async acquire(key: string, owner: string, now: Date) {
    const path = `${prefix}/locks/${key}.json`;
    const prior = await this.docs.read<{ expiresAt: number }>(path);
    if (prior && prior.data.expiresAt > now.getTime()) return false;
    return this.docs.write(path, { owner, expiresAt: now.getTime() + leaseMs }, prior?.etag ?? null);
  }

  async release(key: string, owner: string) {
    const path = `${prefix}/locks/${key}.json`;
    const prior = await this.docs.read<{ owner: string }>(path);
    if (prior?.data.owner === owner) await this.docs.write(path, { owner, expiresAt: 0 }, prior.etag);
  }

  private path(now: Date) { return `${prefix}/quota/${day(now)}.json`; }

  private available(ledger: Ledger, ids: readonly string[]) {
    const used = [ledger.total, ...ids.map((id) => ledger.visitors[id] ?? 0)];
    if (used.some((value) => !Number.isSafeInteger(value) || value < 0)) throw new Error("Invalid Lens quota ledger.");
    return Math.max(0, Math.min(this.limits.global - used[0], ...used.slice(1).map((value) => this.limits.visitor - value)));
  }

  async remaining(now: Date, visitor: Visitor) {
    const ledger = (await this.docs.read<Ledger>(this.path(now)))?.data ?? empty();
    return this.available(ledger, keys(visitor));
  }

  async reserve(now: Date, visitor: Visitor, credits: number) {
    const path = this.path(now), ids = keys(visitor);
    for (let attempt = 0; attempt < 4; attempt++) {
      const old = await this.docs.read<Ledger>(path);
      const ledger = old?.data ?? empty();
      const available = this.available(ledger, ids);
      if (available < credits) return;
      const visitors = { ...ledger.visitors };
      for (const id of ids) visitors[id] = (visitors[id] ?? 0) + credits;
      if (await this.docs.write(path, { total: ledger.total + credits, visitors }, old?.etag ?? null)) return available - credits;
    }
    throw new Error("Concurrent Lens quota changes prevented a safe write.");
  }
}
