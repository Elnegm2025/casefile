import "server-only";
import { observationTerms, verifiedSources } from "../../data/missions/starter";
import type { DeductionResult, EvidenceVerdict, Mission, TheorySubmission, VerifiedAttribute } from "../contracts/mission";
import type { LensEvidenceCard } from "../contracts/lens";
import { getMission } from "./index";

const sourceId = /^cnt_[a-z\d]{1,80}$/i;
const normalized = (text: string) => text.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();

function normalizedTheory(text: string) {
  return normalized(text).replace(/\b(?:a|an|the)\s+/g, "").replace(/\b(miniature|model|effect|set)s\b/g, "$1");
}

export function parseTheorySubmission(input: unknown): TheorySubmission | undefined {
  if (!input || typeof input !== "object" || Array.isArray(input) || !("theory" in input) ||
      !("evidenceIds" in input) || !("observation" in input)) return;
  const { theory, evidenceIds, observation } = input;
  if (typeof theory !== "string" || !theory.trim() || theory.length > 160 ||
      typeof observation !== "string" || observation.length > 600 ||
      !Array.isArray(evidenceIds) || evidenceIds.length > 8 ||
      !evidenceIds.every((id) => typeof id === "string" && sourceId.test(id))) return;
  return { theory: theory.trim(), observation: observation.trim(), evidenceIds: [...new Set<string>(evidenceIds)] };
}

function hasAttribute(card: LensEvidenceCard, attr: VerifiedAttribute) {
  const expected = normalized(attr.excerpt);
  if (!expected) return false;
  if (attr.kind === "visual") {
    return card.frames.some(({ timestampSeconds }) => timestampSeconds === attr.timestampSeconds && String(timestampSeconds) === attr.excerpt);
  }
  if (attr.kind === "caption") return !!card.caption && normalized(card.caption).includes(expected);
  return card[attr.kind].some(({ text, timestampSeconds }) => timestampSeconds === attr.timestampSeconds && normalized(text).includes(expected));
}

function observationClauses(text: string) {
  return text.normalize("NFKC").toLowerCase().replace(/’/g, "'")
    .split(/(?<=[!?;\n])|(?<=(?<!\d)[.:])|(?<=[.:])(?!\d)/)
    .filter((clause) => !clause.endsWith("?"))
    .flatMap((clause) => clause.split(/\b(?:but|however)\b/))
    .map((clause) => clause.replace(/[^\p{L}\p{N}'/.:-]+/gu, " "));
}

function hasAffirmedTerm(clause: string, term: RegExp) {
  for (const match of clause.matchAll(new RegExp(term.source, term.flags + "g"))) {
    const before = clause.slice(0, match.index).trim().split(/\s+/).slice(-4).join(" ");
    if (/\b(?:no|not|never|without|neither|nor|none|lack\w*|\w+n't|instead of|rather than)\b/.test(before)) continue;
    const after = clause.slice(match.index + match[0].length);
    if (/^\s+(?:(?:(?:is|are|was|were|has|have|had|did)\s+)?(?:not|never)|\w+n't)\s+(?:been\s+)?(?:be\s+)?(?:used?|show(?:n)?|present|there|visible|appear(?:ed)?)\b/.test(after) ||
        /^\s+(?:(?:is|are|was|were)\s+)?absent\b/.test(after)) continue;
    return true;
  }
  return false;
}

const digitalBuild = /\b(?:cgi|computer[ -]generated|digital(?:ly)?)\b/;

function evaluate(mission: Mission, submission: TheorySubmission): DeductionResult {
  const theory = normalizedTheory(submission.theory);
  const correct = [mission.acceptedAnswer.text, ...mission.acceptedAnswer.aliases].some((answer) => normalizedTheory(answer) === theory);
  const evidenceVerdicts: EvidenceVerdict[] = submission.evidenceIds.map((orianeId) => {
    const rule = mission.supportingEvidenceByOrianeId[orianeId];
    const verified = verifiedSources.get(orianeId);
    if (verified && rule?.requiredAttributes.every((attr) => hasAttribute(verified, attr))) {
      return { orianeId, status: "supporting", feedback: rule.explanation };
    }
    const decoyNote = mission.decoyNotesByOrianeId[orianeId];
    if (verified && decoyNote) return { orianeId, status: "irrelevant", feedback: decoyNote };
    return { orianeId, status: "unverified", feedback: "This clip has not been verified as support for this mission. Choose a source whose actual frame, caption, or words establish the connection." };
  });
  const supporting = evidenceVerdicts.filter(({ status }) => status === "supporting");
  const observations = observationClauses(submission.observation).filter((clause) => !hasAffirmedTerm(clause, digitalBuild));
  const namesClue = supporting.some(({ orianeId }) => observationTerms[orianeId]?.some((term) =>
    observations.some((observation) => hasAffirmedTerm(observation, term))));
  if (correct && supporting.length >= mission.minimumSupportingSources && namesClue) {
    const rejected = evidenceVerdicts.filter(({ status }) => status !== "supporting").map(({ feedback }) => feedback);
    if (!rejected.length) {
      const example = Object.values(mission.decoyNotesByOrianeId)[0];
      if (example) rejected.push(example);
    }
    return {
      outcome: "full", evidenceVerdicts,
      feedback: `${mission.acceptedAnswer.text} is supported. ${supporting.map(({ feedback }) => feedback).join(" ")}${rejected.length ? ` ${rejected.join(" ")}` : ""} You verified independent evidence instead of trusting a search match.`,
      skillAwards: mission.skill === "discovery" ? [{ skill: "discovery", points: 2 }] :
        [{ skill: "deduction", points: 3 }, { skill: "verification", points: 2 }],
    };
  }
  if (correct) {
    return { outcome: "partial-no-evidence", evidenceVerdicts, feedback: supporting.length < mission.minimumSupportingSources
      ? `Your theory fits. Pin ${mission.minimumSupportingSources === 1 ? "a verified source" : `${mission.minimumSupportingSources} independent supporting sources`} and explain what in those clips proves it.`
      : "Your theory and clips fit. In your observation, name a specific detail from a selected clip that ties it to your theory.",
    skillAwards: [] };
  }
  if (supporting.length) {
    return { outcome: "wrong-with-relevant-evidence", evidenceVerdicts,
      feedback: `You found a relevant lead. ${supporting[0].feedback} Revisit the question and use that clue to revise your theory.`, skillAwards: [] };
  }
  return { outcome: "wrong", evidenceVerdicts, feedback: "That theory isn't supported. Try a different search action and inspect what the source actually shows or describes before revising your theory.", skillAwards: [] };
}

export function validateDeduction(id: string, input: unknown): DeductionResult | undefined {
  const mission = getMission(id);
  const submission = parseTheorySubmission(input);
  if (mission && submission) return evaluate(mission, submission);
}
