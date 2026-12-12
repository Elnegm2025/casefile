import records from "./index.json";
import { reviewedSeeds } from "./seed-v2";
import type { Case } from "../../lib/contracts";
import type { CaseTheme, CaseV2, Difficulty, EvidenceItem, Interest } from "../../lib/contracts/index";

type Context = {
  primaryContext: string;
  role: EvidenceItem["role"];
  spoken?: boolean;
  sealFrame?: boolean;
};

type Review = {
  interests: readonly Interest[];
  difficulty: Difficulty;
  theme: CaseTheme;
  contexts: Record<string, Context>;
};

function theme(light: string, dark: string): CaseTheme {
  return { palette: { light, dark }, poster: null };
}

const reviews: Record<string, Review> = {
  "three-views-of-the-thames": {
    interests: ["internet-culture", "technology", "entertainment"],
    difficulty: "mastermind",
    theme: theme("#87a4b5", "#a38e68"),
    contexts: {
      cnt_0637dbddc89da51bff987166515a: { primaryContext: "A tall ship passes through a raised crossing.", role: "primary" },
      cnt_974ba87d4fff79bbc0a9b190df93: { primaryContext: "A phone camera test from the riverfront.", role: "primary" },
      cnt_f85011408a89b857b0f371f0f292: { primaryContext: "A snowy costume film promotion.", role: "primary" },
    },
  },
  "loop-in-motion": {
    interests: ["sports", "history"],
    difficulty: "detective",
    theme: theme("#3c3a35", "#a9ab97"),
    contexts: {
      cnt_eb7981d20bba10a2b851d07833d5: { primaryContext: "An archival gym film demonstrates Double Dutch.", role: "primary" },
      cnt_5c5b50d23d4fc4e8e74af0457a9c: { primaryContext: "A football player visits an NFL Play 60 community drill station.", role: "primary", spoken: true },
      cnt_70e8a97e670a69e31fabf292aacf: { primaryContext: "A modern flow-rope training tutorial.", role: "primary" },
    },
  },
  "arches-after-dark": {
    interests: ["travel", "history"],
    difficulty: "detective",
    theme: theme("#281611", "#3d2616"),
    contexts: {
      cnt_93779b6ac62fded5ce49da366cf0: { primaryContext: "An outdoor dance at night.", role: "incidental" },
      cnt_558b7c23ec1b2f7563ac7aae977c: { primaryContext: "A street-level view of an ancient arena exterior.", role: "primary" },
      cnt_9d72a2d9ab961d4f4be1018d67f5: { primaryContext: "An interior tour looks down into the arena passages.", role: "primary", sealFrame: true },
    },
  },
  "light-above-the-roofs": {
    interests: ["travel", "entertainment"],
    difficulty: "curious",
    theme: theme("#7ea5b3", "#3d403e"),
    contexts: {
      cnt_899e3a2d9d36c1caa6bfda8e46f8: { primaryContext: "A filmmaker opens with a skyline montage.", role: "primary" },
      cnt_56bb08f4c1b620747082c6fcc798: { primaryContext: "An athlete's clip includes evening skyline footage.", role: "incidental" },
      cnt_27a3d2a5486a88969a25353f48e2: { primaryContext: "A travel clip closes with a night skyline.", role: "primary" },
    },
  },
  "blue-hour-crossing": {
    interests: ["travel", "entertainment"],
    difficulty: "curious",
    theme: theme("#919fae", "#575c62"),
    contexts: {
      cnt_79314b62c7c9bf5aaa14aad1b65e: { primaryContext: "Tourists film a river crossing from the waterfront.", role: "primary" },
      cnt_2ef0659e304ae9f5c34907770ad7: { primaryContext: "A waterfront café visit shows hot chocolate and a river view.", role: "incidental" },
      cnt_ab88814738592201a6a940ee272a: { primaryContext: "An outdoor performance draws a riverside crowd.", role: "incidental" },
    },
  },
};

function migrateCase(entry: Case, review: Review): CaseV2 | undefined {
  const answer = entry.choices[entry.answerIndex];
  if (!answer) return;
  const evidence: EvidenceItem[] = [];
  for (const item of entry.evidence) {
    const context = review.contexts[item.orianeId];
    if (!context) return;
    evidence.push({
      ...item,
      primaryContext: context.primaryContext,
      evidence: [{
        kind: context.spoken ? "spoken" : "visual",
        excerpt: context.spoken ? item.relevance : item.clue,
        timestampSeconds: item.cueSeconds,
      }],
      connectionToAnswer: item.relevance,
      role: context.role,
      leakRisk: "high",
      revealStage: {
        creator: "reveal",
        url: "reveal",
        playbackUrl: "reveal",
        primaryContext: "reveal",
        connectionToAnswer: "reveal",
        relevance: "reveal",
        ...(context.spoken && { evidence: "reveal" }),
        ...(context.sealFrame && { thumbnailUrl: "reveal" }),
        ...(entry.mode === "archaeology" && { publishedAt: "reveal" }),
      },
    });
  }

  const fields = {
    id: entry.id,
    releaseDate: entry.releaseDate,
    title: entry.title,
    briefing: entry.briefing,
    interests: review.interests,
    difficulty: review.difficulty,
    theme: review.theme,
    answer,
    distractors: entry.choices.filter((_, index) => index !== entry.answerIndex),
    hints: entry.hints,
    explanations: {
      summary: entry.reveal,
      byEvidenceId: Object.fromEntries(evidence.map((item) => [item.orianeId, item.relevance])),
    },
    verificationUrl: entry.verificationUrl,
    evidence,
  };

  switch (entry.mode) {
    case "where-in-the-world":
      return { ...fields, mechanic: "where-in-the-world", question: "Which landmark appears in all three clips?" };
    case "common-thread":
      return { ...fields, mechanic: "connect-the-dots", question: "What do the three clips share?" };
    case "archaeology":
      return {
        ...fields,
        mechanic: "time-warp",
        question: "In what order were the three clips uploaded, from oldest to newest?",
        answerOrder: [...evidence].sort((a, b) => Date.parse(a.publishedAt) - Date.parse(b.publishedAt)).map((item) => item.orianeId),
      };
  }
}

export const v2Cases: readonly CaseV2[] = (records as Case[]).flatMap((entry) => {
  const review = reviews[entry.id];
  const upgraded = review && migrateCase(entry, review);
  return upgraded ? [upgraded] : [];
});

export const caseSeeds: readonly CaseV2[] = [...v2Cases, ...reviewedSeeds];
