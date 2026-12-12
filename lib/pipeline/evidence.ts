import type { CaseV2, EvidenceItem } from "../contracts/index";
import type { FullContent } from "../oriane/client";

type Video = FullContent["media"][number];
type SourceMedia = Pick<Video, "type" | "duration" | "caption"> & Partial<Pick<Video, "frames" | "transcript" | "transcriptChunks" | "onScreenText">>;
export type Source = Pick<FullContent, "id" | "platform" | "platformId" | "profileHandle" | "format" | "title" | "caption" | "publishedAt" | "viewsCount"> & { media: SourceMedia[] };

export type Annotation = {
  orianeId: string;
  primaryContext: string;
  excerpt: EvidenceItem["evidence"][number];
  connectionToAnswer: string;
  clue: string;
  role: EvidenceItem["role"];
  previewAt?: number;
};

export type Proposal = Omit<CaseV2, "evidence" | "explanations" | "verificationUrl"> & {
  answerOrder?: readonly string[];
  subject?: string;
  aliases?: readonly string[];
  notes: string;
  annotations: readonly Annotation[];
};

export const terms = (value: string) => value.normalize("NFKD").replace(/\p{M}/gu, "")
  .toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();

export function contains(value: string, needles: readonly string[]) {
  const padded = ` ${terms(value)} `;
  return needles.some((needle) => terms(needle) && padded.includes(` ${terms(needle)} `));
}

export function leaksAnswer(value: string, needles: readonly string[]) {
  return contains(value, needles.flatMap((needle) => [needle, terms(needle).replaceAll(" ", "")]));
}

export function denies(value: string, needles: readonly string[]) {
  const phrases = needles.map(terms).filter(Boolean);
  if (!phrases.length) return false;
  const negation = /(?:^| )(?:no(?: actual)?|without(?: (?:using|doing))?|(?:not|never|\p{L}+n t)(?: (?:actually|really|ever))?(?: (?:use|uses|used|using|do|does|did|doing|cover|feature|show|involve))?)(?: (?:any|a|an|the|much|some))?$/u;
  return value.split(/[.!?;:,\n–—]/).some((sentence) => {
    const words = terms(sentence).split(" ");
    return words.some((_, i) => {
      const prior = words.slice(Math.max(0, i - 5), i).join(" ");
      if (!negation.test(prior)) return false;
      const rest = words.slice(i).join(" ");
      return phrases.some((phrase) => rest === phrase || rest.startsWith(phrase + " "));
    });
  });
}

export function contextText(row: Source) {
  return [row.title ?? row.caption?.split("\n")[0] ?? "",
    (row.caption ?? videoOf(row)?.caption ?? "").split(/\n\s*\n/)[0].slice(0, 350)];
}

export function videoOf(row: Source) {
  return row.media.find(({ type }) => type === "video");
}

function sourceLinks(row: Source, cue: number) {
  if (row.platform === "youtube" && /^[\w-]{11}$/.test(row.platformId)) return {
    url: `https://www.youtube.com/watch?v=${row.platformId}`,
    playbackUrl: `https://www.youtube-nocookie.com/embed/${row.platformId}?start=${cue}`,
  };
  if (row.platform === "tiktok" && /^\d{15,24}$/.test(row.platformId) && /^[\w.]+$/.test(row.profileHandle)) return {
    url: `https://www.tiktok.com/@${row.profileHandle}/video/${row.platformId}`,
    playbackUrl: `https://www.tiktok.com/player/v1/${row.platformId}?description=0&music_info=0&autoplay=0`,
  };
}

export function usable(row: Source) {
  return row.format === "video" && /^cnt_[a-z\d]+$/i.test(row.id) && !!row.profileHandle?.trim() &&
    !!sourceLinks(row, 0) && Number.isSafeInteger(row.viewsCount) && row.viewsCount! >= 0 &&
    /^\d{4}-\d{2}-\d{2}T/.test(row.publishedAt) && Number.isFinite(Date.parse(row.publishedAt)) &&
    (videoOf(row)?.duration ?? 0) > 0;
}

function evidenceFor(row: Source, annotation: Annotation, spoilers: readonly string[]): EvidenceItem {
  const { excerpt, previewAt } = annotation;
  const video = videoOf(row);
  const timestamp = excerpt.timestampSeconds;
  if (!usable(row) || !video || (timestamp !== null && (!Number.isFinite(timestamp) || timestamp < 0 || timestamp >= video.duration!)) ||
      [annotation.primaryContext, annotation.connectionToAnswer, annotation.clue, excerpt.excerpt].some((value) => !value.trim())) {
    throw new Error(`Incomplete source or annotation: ${row.id}`);
  }
  const frame = video.frames?.find((entry) => entry.timestampSeconds === timestamp);
  const preview = video.frames?.find((entry) => entry.timestampSeconds === previewAt);
  if (excerpt.kind === "visual" && !frame ||
      excerpt.kind === "ocr" && !frame?.onScreenTextRegions?.some(({ text }) => terms(text) === terms(excerpt.excerpt)) ||
      excerpt.kind === "spoken" && !(timestamp === null ?
        video.transcript && contains(video.transcript, [excerpt.excerpt]) :
        video.transcriptChunks?.some(({ startSeconds, text }) => startSeconds === timestamp && contains(text, [excerpt.excerpt])))) {
    throw new Error(`Excerpt has no matching timestamped Oriane evidence: ${row.id}`);
  }
  if (previewAt !== undefined && (!preview || preview.timestampSeconds < 0 || preview.timestampSeconds >= video.duration! ||
      !preview.url.startsWith("https://social-catalog-static.oriane.xyz/") ||
      preview.onScreenTextRegions?.some(({ text }) => leaksAnswer(text, spoilers)))) {
    throw new Error(`Missing or spoiler-bearing frame: ${row.id}`);
  }
  const cueSeconds = Math.floor(timestamp ?? 0);
  return {
    orianeId: row.id,
    platform: row.platform,
    creator: row.profileHandle,
    views: row.viewsCount!,
    publishedAt: new Date(row.publishedAt).toISOString(),
    ...sourceLinks(row, cueSeconds)!,
    thumbnailUrl: preview?.url ?? null,
    cueSeconds,
    clue: annotation.clue,
    relevance: annotation.connectionToAnswer,
    primaryContext: annotation.primaryContext,
    evidence: [excerpt],
    connectionToAnswer: annotation.connectionToAnswer,
    role: annotation.role,
    leakRisk: "high",
    revealStage: {
      creator: "reveal", url: "reveal", playbackUrl: "reveal", publishedAt: "reveal",
      primaryContext: "reveal", evidence: "reveal", relevance: "reveal", connectionToAnswer: "reveal",
    },
  };
}

export function validateProposal(proposal: Proposal, sources: readonly Source[]): CaseV2 {
  const { annotations, aliases = [], notes, answerOrder, subject, ...fields } = proposal;
  const { title, question, briefing, distractors, answer, hints, mechanic } = fields;
  const choices = [answer, ...distractors].map(terms);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(fields.id) || !fields.interests.length ||
      [title, question, briefing, notes].some((value) => !value.trim()) || hints.length < 2 ||
      hints.some((hint) => !hint.trim()) || choices.length !== 4 || new Set(choices).size !== 4 || choices.some((choice) => !choice) ||
      annotations.length !== 3) throw new Error("Incomplete or ambiguous puzzle.");

  const spoilers = mechanic === "time-warp" ? [...(subject ? [subject] : []), ...aliases] : [answer, ...aliases];
  if ([title, briefing, question, ...hints, ...annotations.map(({ clue }) => clue)].some((value) => leaksAnswer(value, spoilers))) {
    throw new Error("Public copy leaks the answer.");
  }
  if (mechanic !== "eagle-eye" && annotations.some(({ role }) => role !== "primary")) {
    throw new Error("Incidental evidence is only allowed for an intentional observation challenge.");
  }
  if (mechanic === "eagle-eye" && annotations.some(({ role, previewAt, excerpt }) =>
    role === "incidental" && (excerpt.kind !== "visual" || previewAt !== excerpt.timestampSeconds))) {
    throw new Error("Incidental observations require a matching visible frame.");
  }

  const index = new Map(sources.map((row) => [row.id, row]));
  const subjectTerms = subject ? [subject, ...aliases] : mechanic === "connect-the-dots" ? spoilers : [];
  const evidence = annotations.map((annotation) => {
    const row = index.get(annotation.orianeId);
    if (!row) throw new Error(`Missing Oriane source: ${annotation.orianeId}`);
    if ([...contextText(row), annotation.excerpt.excerpt].some((text) => denies(text, subjectTerms))) {
      throw new Error(`Evidence explicitly negates the shared subject: ${row.id}`);
    }
    return evidenceFor(row, annotation, spoilers);
  });
  if (new Set(evidence.map(({ url }) => url)).size !== 3 || new Set(evidence.map(({ orianeId }) => orianeId)).size !== 3) {
    throw new Error("Puzzle contains duplicate posts.");
  }
  const shared = {
    ...fields,
    evidence,
    explanations: { summary: notes, byEvidenceId: Object.fromEntries(evidence.map((item) => [item.orianeId, item.connectionToAnswer])) },
    verificationUrl: evidence[0].url,
  };
  if (mechanic === "time-warp") {
    const chronology = [...evidence].sort((a, b) => a.publishedAt.localeCompare(b.publishedAt));
    const order = chronology.map(({ orianeId }) => orianeId);
    const labelOrder = chronology.map((item) => `0${evidence.indexOf(item) + 1}`).join(" → ");
    if (new Set(evidence.map(({ publishedAt }) => publishedAt)).size !== 3 || order.join() !== answerOrder?.join() ||
        answer !== labelOrder || !distractors.every((choice) => /^0[1-3] → 0[1-3] → 0[1-3]$/.test(choice) && new Set(choice.split(" → ")).size === 3)) {
      throw new Error("Ambiguous or incorrect Oriane chronology.");
    }
    return { ...shared, mechanic, answerOrder: order };
  }
  return { ...shared, mechanic };
}

export function caseFingerprint(entry: CaseV2) {
  return entry.evidence.map(({ url }) => url).sort().join("|");
}
