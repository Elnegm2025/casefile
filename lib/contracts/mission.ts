import type { LensEvidenceCard, LensSearchMode } from "./lens";
import type { Skill, SkillAward } from "./mastery";

export interface InvestigativeAction {
  id: string;
  label: string;
  query: string;
  mode: LensSearchMode;
}

export interface MissionBrief {
  id: string;
  title: string;
  briefing: string;
  question: string;
  initialEvidence: LensEvidenceCard;
  actions: readonly Pick<InvestigativeAction, "id" | "label">[];
  skill: Skill;
}

export interface VerifiedAttribute {
  id: string;
  observation: string;
  excerpt: string;
  kind: "caption" | "transcript" | "ocr" | "visual";
  timestampSeconds: number | null;
}

export interface SupportingEvidence {
  requiredAttributes: readonly [VerifiedAttribute, ...VerifiedAttribute[]];
  explanation: string;
}

export interface Mission extends Omit<MissionBrief, "actions"> {
  actions: readonly InvestigativeAction[];
  acceptedAnswer: { text: string; aliases: readonly string[] };
  minimumSupportingSources: number;
  supportingEvidenceByOrianeId: Readonly<Partial<Record<string, SupportingEvidence>>>;
  decoyNotesByOrianeId: Readonly<Partial<Record<string, string>>>;
}

export interface TheorySubmission {
  theory: string;
  evidenceIds: readonly string[];
  observation: string;
}

export interface EvidenceVerdict {
  orianeId: string;
  status: "supporting" | "irrelevant" | "unverified";
  feedback: string;
}

export interface DeductionResult {
  outcome: "full" | "partial-no-evidence" | "wrong-with-relevant-evidence" | "wrong";
  evidenceVerdicts: readonly EvidenceVerdict[];
  feedback: string;
  skillAwards: readonly SkillAward[];
}
