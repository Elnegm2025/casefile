import { createHash } from "node:crypto";
import type { CaseV2, Difficulty, Interest } from "../contracts/index";
import type { Oriane, SearchBody } from "../oriane/client";
import { caseFingerprint, contains, contextText, denies, leaksAnswer, terms, usable, validateProposal, videoOf, type Annotation, type Proposal, type Source } from "./evidence";
import { topics, type Topic } from "./topics";

export type GenerationInput = { interests: readonly Interest[]; difficulty: Difficulty };
type Search = Pick<Oriane, "search">;
const candidateLimit = 4;
const exhibitCount = 3;
const maxTopicAttempts = 3;
const maxFilterValues = 500;
const discoveryPlatforms = ["youtube", "tiktok"] as const;
const discoveryFormat = "video";
export const requestCreditQuota = 200;
export const dailyCreditQuota = 1_000;

function mention(row: Source, topic: Topic) {
  const aliases = [topic.answer, ...topic.aliases];
  const [headline, introduction] = contextText(row);
  if (denies(headline, aliases) || denies(introduction, aliases)) return 0;
  return contains(headline, aliases) ? 2 : contains(introduction, aliases) ? 1 : 0;
}

function inspect(row: Source, topic: Topic): Annotation | undefined {
  const video = videoOf(row);
  if (!video || !mention(row, topic)) return;
  const aliases = [topic.answer, ...topic.aliases];
  const ambiguous = (text: string) => contains(text, topic.distractors);
  if (ambiguous(row.title ?? "")) return;
  if ([video.transcript ?? "", ...video.transcriptChunks?.map(({ text }) => text) ?? []]
    .some((text) => denies(text, aliases))) return;
  const validTime = (seconds: number) => Number.isFinite(seconds) && seconds >= 0 && seconds < video.duration!;
  const supports = (text: string) => contains(text, aliases) && !ambiguous(text) && !denies(text, aliases);
  const spokenText = video.transcriptChunks?.find(({ text, startSeconds }) =>
    validTime(startSeconds) && supports(text));
  const ocrFrame = video.frames?.find((frame) => validTime(frame.timestampSeconds) &&
    frame.onScreenTextRegions?.some(({ text }) => supports(text)));
  const ocrText = ocrFrame?.onScreenTextRegions?.find(({ text }) => supports(text));
  const transcriptAlias = video.transcript && !ambiguous(video.transcript) && aliases.find((alias) => contains(video.transcript!, [alias]));
  const excerpt: Annotation["excerpt"] | undefined = spokenText ?
    { kind: "spoken", excerpt: spokenText.text.trim(), timestampSeconds: spokenText.startSeconds } :
    ocrFrame && ocrText ? { kind: "ocr", excerpt: ocrText.text, timestampSeconds: ocrFrame.timestampSeconds } :
    transcriptAlias && video.transcript ?
      { kind: "spoken", excerpt: video.transcript.split(/(?<=[.!?])\s+/).find((sentence) => contains(sentence, [transcriptAlias])) ?? video.transcript,
        timestampSeconds: null } : undefined;
  if (!excerpt) return;
  return {
    orianeId: row.id, role: "primary", primaryContext: topic.context, excerpt,
    connectionToAnswer: `The creator’s headline or introduction and ${excerpt.kind === "spoken" ? "recorded speech" : "on-screen text"} identify ${topic.answer}.`,
    clue: "",
  };
}

function captionClue(row: Source, topic: Topic) {
  const headline = (row.title || row.caption?.split("\n")[0] || "").slice(0, 145);
  const words = headline.split(/\s+/);
  const answers = [topic.answer, ...topic.aliases].map(terms);
  const compact = new Set(answers.map((answer) => answer.replaceAll(" ", "")));
  const clean: string[] = [];
  for (let position = 0; position < words.length; position++) {
    const width = [3, 2, 1].find((n) => {
      const phrase = terms(words.slice(position, position + n).join(" "));
      return answers.includes(phrase) || (n === 1 && compact.has(phrase));
    });
    if (width) {
      clean.push("▰▰▰");
      position += width - 1;
    } else clean.push(words[position]);
  }
  const clue = clean.join(" ").replace(/https?:\/\/\S+/g, "").trim();
  if (terms(clue).length < 9 || leaksAnswer(clue, answers) || contains(clue, topic.distractors)) return;
  return `Creator’s headline, with any answer terms withheld: “${clue}”`;
}

function dateWindow(value: string) {
  const date = new Date(value);
  const day = date.getUTCDate();
  const point = day < 11 ? "Early" : day < 21 ? "Mid" : "Late";
  return `${point} ${new Intl.DateTimeFormat("en", { month: "long", year: "numeric", timeZone: "UTC" }).format(date)}`;
}

function propose(rows: readonly Source[], annotations: readonly Annotation[], topic: Topic, difficulty: Difficulty, now: Date): Proposal | undefined {
  const id = `dispatch-${createHash("sha256").update(rows.map(({ id }) => id).sort().join("|")).digest("hex").slice(0, 18)}`;
  const releaseDate = now.toISOString().slice(0, 10);
  const common = { id, releaseDate, interests: [topic.interest], difficulty, theme: { palette: { light: "#b4aea0", dark: "#353435" }, poster: null } };
  const windows = rows.map(({ publishedAt }) => dateWindow(publishedAt));
  if (difficulty !== "curious" && new Set(windows).size === 3) {
    const order = [...rows].sort((a, b) => Date.parse(a.publishedAt) - Date.parse(b.publishedAt));
    const answer = order.map((row) => `0${rows.indexOf(row) + 1}`).join(" → ");
    return {
      ...common, mechanic: "time-warp", title: "The Upload Trail", subject: topic.answer, aliases: topic.aliases,
      briefing: "These three uploads cover the same subject. Piece together the file dates.",
      question: "In what order were these clips uploaded, from oldest to newest?",
      answer, answerOrder: order.map(({ id }) => id),
      distractors: ["02 → 03 → 01", "03 → 01 → 02", "02 → 01 → 03", "01 → 03 → 02"].filter((choice) => choice !== answer).slice(0, 3),
      hints: ["Start with the year and month.", "If two clues share a month, compare where each falls within that month."],
      notes: `All three uploads feature ${topic.answer}. Oriane records these dates: ${order.map((row) => row.publishedAt.slice(0, 10)).join(" → ")} (UTC).`,
      annotations: annotations.map((annotation, i) => ({ ...annotation, clue: `The upload came in ${windows[i]}.`,
        connectionToAnswer: `The clip features ${topic.answer}; its recorded upload date is ${rows[i].publishedAt.slice(0, 10)} UTC.` })),
    };
  }
  const clues = rows.map((row) => captionClue(row, topic));
  if (clues.some((clue) => !clue) || new Set(clues).size !== 3) return;
  return {
    ...common, mechanic: "connect-the-dots", title: "The Missing Phrase",
    briefing: "Three creators, one subject. Compare what is left of each headline.",
    question: "Which subject is supported by all three clips?", answer: topic.answer,
    aliases: topic.aliases, distractors: topic.distractors, hints: topic.hints,
    notes: `The creators independently identify the same subject: ${topic.answer}.`,
    annotations: annotations.map((annotation, i) => ({ ...annotation, clue: clues[i]! })),
  };
}

async function discover(client: Search, topic: Topic, difficulty: Difficulty, used: ReadonlySet<string>) {
  const match = { includesExactly: { values: [topic.answer, ...topic.aliases], operator: "or" as const }, operator: "and" as const };
  const remainingFilterValues = maxFilterValues - discoveryPlatforms.length - 1 - 2 * match.includesExactly.values.length;
  const excluded = [...used].slice(0, remainingFilterValues);
  const filters: SearchBody["filters"] = {
    ...(excluded.length && { id: { excludes: excluded, operator: "and" } }),
    platform: { includes: [...discoveryPlatforms], operator: "and" },
    format: { includes: [discoveryFormat], operator: "and" },
    caption: match,
    transcript: match,
  };
  const basic = await client.search({ operator: "and", filters }, candidateLimit, "basic",
    difficulty === "curious" ? "viewsCount:desc" : "publishedAt:desc");
  const creators = new Set<string>(), posts = new Set<string>();
  return [...basic.data.results].filter((row) => usable(row) && mention(row, topic) > 0 && !used.has(row.id))
    .sort((a, b) => mention(b, topic) - mention(a, topic)).filter((row) => {
      const post = `${row.platform}:${row.platformId}`;
      const creator = row.profileHandle.toLowerCase();
      if (posts.has(post) || creators.has(creator)) return false;
      posts.add(post);
      creators.add(creator);
      return true;
    }).slice(0, candidateLimit);
}

export type GenerationPhase = "loading" | "validating";

export async function generateCase(client: Search, input: GenerationInput, existing: readonly CaseV2[], now = new Date(),
  progress: (phase: GenerationPhase) => void = () => {}) {
  const matching = topics.filter((topic) => input.interests.includes(topic.interest))
    .sort((a, b) => input.interests.indexOf(a.interest) - input.interests.indexOf(b.interest));
  if (!matching.length) return;
  const offset = existing.filter((entry) => entry.interests.some((interest) => input.interests.includes(interest))).length;
  const used = new Set(existing.flatMap((entry) => entry.evidence.map(({ orianeId }) => orianeId)));
  progress("loading");
  for (let attempt = 0; attempt < Math.min(matching.length, maxTopicAttempts); attempt++) {
    const topic = matching[(offset + attempt) % matching.length];
    const shortlist = await discover(client, topic, input.difficulty, used);
    if (shortlist.length >= exhibitCount) {
      // Once a fallback has used more discovery credits, reserve full review for the three required clips.
      const ids = shortlist.slice(0, attempt === 0 ? candidateLimit : exhibitCount).map(({ id }) => id);
      return review(client, topic, ids, input.difficulty, existing, now, progress);
    }
  }
}

async function review(client: Search, topic: Topic, ids: string[], difficulty: Difficulty, existing: readonly CaseV2[],
  now: Date, progress: (phase: GenerationPhase) => void) {
  const full = await client.search({ operator: "and", filters: { id: { includes: ids, operator: "and" } } },
    ids.length, "full", "publishedAt:desc");
  progress("validating");
  const sourceById = new Map(full.data.results.map((row) => [row.id, row]));
  const reviewed = ids.flatMap((id) => {
    const row = sourceById.get(id);
    const annotation = row && inspect(row, topic);
    return row && annotation ? [{ row, annotation }] : [];
  });
  if (reviewed.length < exhibitCount) return;
  // Try the highest-ranked triple first, then substitute the spare for each of its members.
  for (let omit = exhibitCount; omit >= (reviewed.length > exhibitCount ? 0 : exhibitCount); omit--) {
    const group = reviewed.filter((_, i) => i !== omit);
    const rows = group.map(({ row }) => row);
    const proposal = propose(rows, group.map(({ annotation }) => annotation), topic, difficulty, now);
    if (!proposal) continue;
    try {
      const entry = validateProposal(proposal, rows);
      if (!existing.some((old) => old.id === entry.id || caseFingerprint(old) === caseFingerprint(entry))) return entry;
    } catch {
      continue;
    }
  }
}
