import { modes, type Case, type EvidenceItem } from "./contracts";
import type { Content } from "./oriane/client";
import type { components } from "./oriane/schema";

type Frame = components["schemas"]["SearchContentsResponse.Frame.Body"];
type Media = Content["media"][number] & { frames?: Frame[] };
export type Candidate = Pick<Content, "id" | "platform" | "platformId" | "platformType" | "profileHandle" | "title" | "caption" | "thumbnailMediaUrl" | "publishedAt" | "viewsCount" | "format"> & { media: Media[] };

export type CaseDraft = Omit<Case, "mode" | "evidence"> & {
  mode?: Case["mode"];
  answerAliases: string[];
  evidence: Array<Pick<EvidenceItem, "orianeId" | "cueSeconds" | "clue" | "relevance"> & { previewAt?: number }>;
};

function normalized(value: string) {
  return value.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

function leaks(value: string, terms: string[]) {
  const haystack = ` ${normalized(value)} `;
  return terms.some((term) => haystack.includes(` ${term} `));
}

function https(value: string | null): string | null {
  try {
    const url = new URL(value ?? "");
    return url.protocol === "https:" && !url.username && !url.password ? url.href : null;
  } catch { return null; }
}

export function dedupe(rows: Candidate[]) {
  const ids = new Set<string>(), posts = new Set<string>();
  return rows.filter((row) => {
    const key = `${row.platform}:${row.platformId}`;
    if (!row.id || !row.platformId || ids.has(row.id) || posts.has(key)) return false;
    ids.add(row.id);
    posts.add(key);
    return true;
  });
}

function normalizeEvidence(row: Candidate, reviewed: CaseDraft["evidence"][number], terms: string[]): EvidenceItem {
  const creator = row.profileHandle?.trim().replace(/^@/, "");
  const views = row.viewsCount;
  const media = row.media?.find((media) => media.type === "video");
  const duration = media?.duration;
  if (row.format !== "video" || !creator || typeof views !== "number" || !Number.isSafeInteger(views) || views < 0 ||
      !/^\d{4}-\d{2}-\d{2}T/.test(row.publishedAt) || !Number.isFinite(Date.parse(row.publishedAt)) ||
      !Number.isSafeInteger(reviewed.cueSeconds) || reviewed.cueSeconds < 0 ||
      typeof duration !== "number" || reviewed.cueSeconds >= duration ||
      !reviewed.clue?.trim() || !reviewed.relevance?.trim()) {
    throw new Error(`Incomplete video metadata or review for ${row.id}.`);
  }

  let url: string, playbackUrl: string;
  if (row.platform === "youtube" && /^[\w-]{11}$/.test(row.platformId)) {
    url = `https://www.youtube.com/watch?v=${row.platformId}`;
    playbackUrl = `https://www.youtube-nocookie.com/embed/${row.platformId}?start=${reviewed.cueSeconds}`;
  } else if (row.platform === "tiktok" && /^\d{15,24}$/.test(row.platformId) && /^[\w.]+$/.test(creator)) {
    url = `https://www.tiktok.com/@${creator}/video/${row.platformId}`;
    playbackUrl = `https://www.tiktok.com/player/v1/${row.platformId}?description=0&music_info=0&autoplay=0`;
  } else {
    throw new Error(`No verified source URL rule for ${row.id}.`);
  }

  const { orianeId, cueSeconds, clue, relevance, previewAt } = reviewed;
  let thumbnailUrl = https(row.thumbnailMediaUrl);
  if (previewAt !== undefined) {
    const frame = media?.frames?.find((item) => item.timestampSeconds === previewAt);
    thumbnailUrl = https(frame?.url ?? null);
    if (!thumbnailUrl || frame?.onScreenTextRegions?.some(({ text }) => leaks(text, terms))) {
      throw new Error(`Missing or spoiler-bearing preview frame for ${row.id}.`);
    }
  }
  return { orianeId, cueSeconds, clue, relevance, platform: row.platform, creator, views, url, playbackUrl,
    publishedAt: new Date(row.publishedAt).toISOString(), thumbnailUrl };
}

export function compileCase(draft: CaseDraft, candidates: Candidate[]): Case {
  const { id, mode = "where-in-the-world", title, releaseDate, briefing, choices, answerIndex, hints, reveal, verificationUrl } = draft;
  const date = new Date(releaseDate + "T00:00:00Z");
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) || !Number.isFinite(date.getTime()) ||
      date.toISOString().slice(0, 10) !== releaseDate ||
      !Object.hasOwn(modes, mode) || !title?.trim() || !briefing?.trim() || !reveal?.trim() || !https(verificationUrl) ||
      !Array.isArray(choices) || choices.length !== 4 || choices.some((choice) => !normalized(choice)) ||
      new Set(choices.map(normalized)).size !== 4 ||
      !Number.isInteger(answerIndex) || answerIndex < 0 || answerIndex >= choices.length ||
      !Array.isArray(hints) || hints.length !== 2 || hints.some((hint) => !hint?.trim()) ||
      !Array.isArray(draft.answerAliases) || !Array.isArray(draft.evidence) || draft.evidence.length !== 3) {
    throw new Error("Incomplete or ambiguous case draft.");
  }
  const terms = [...(mode === "archaeology" ? [] : [choices[answerIndex]]), ...draft.answerAliases].map(normalized).filter(Boolean);
  if ([id, title, briefing, ...hints].some((value) => leaks(value, terms))) throw new Error("Answer leaks in case copy.");
  const byId = new Map(dedupe(candidates).map((row) => [row.id, row]));
  const evidence = draft.evidence.map((reviewed) => {
    const row = byId.get(reviewed.orianeId);
    if (!row) throw new Error(`Missing Oriane evidence ${reviewed.orianeId}.`);
    const item = normalizeEvidence(row, reviewed, terms);
    if ([item.creator, item.clue, row.title ?? ""].some((value) => leaks(value, terms))) {
      throw new Error(`Answer leaks in visible evidence or player title: ${row.id}.`);
    }
    return item;
  });
  if (new Set(evidence.map((item) => item.url)).size !== 3) throw new Error("Case contains duplicate videos.");
  if (mode === "archaeology") {
    const chronology = evidence.map(({ publishedAt }, index) => ({ publishedAt, label: `0${index + 1}` }))
      .sort((a, b) => a.publishedAt.localeCompare(b.publishedAt));
    if (new Set(chronology.map(({ publishedAt }) => publishedAt)).size !== 3 ||
        choices.some((choice) => !/^0[1-3] → 0[1-3] → 0[1-3]$/.test(choice) || new Set(choice.split(" → ")).size !== 3) ||
        choices[answerIndex] !== chronology.map(({ label }) => label).join(" → ")) {
      throw new Error("Chronology choices must match distinct Oriane publication timestamps.");
    }
  }
  return { id, mode, title, releaseDate, briefing, choices, answerIndex,
    hints, reveal, verificationUrl, evidence: evidence as Case["evidence"] };
}
