import type { LensEvidenceCard, Mission, VerifiedAttribute } from "../../lib/contracts/index";
import type { CachedSearch } from "../../lib/lens/store";
import { flagshipMissionId, lensLessonMissionId } from "./ids";
import initialEvidence from "./initial-evidence.json";
import searchesJson from "../oriane-cache/warm.json";

export const sourceIds = {
  taxi: "cnt_7dca9c3f6e5e1bc64b9199aedf96",
  corridor: "cnt_b06a367fb4499a7bdd82aa013d98",
  bbc: "cnt_63c19bc7cb92bd4ecf4ae7774d45",
} as const;

export const warmSearches = searchesJson as readonly (CachedSearch & { requestId: string })[];
export const verifiedSources: ReadonlyMap<string, LensEvidenceCard> = new Map([
  ...warmSearches.flatMap(({ results }) => results),
  initialEvidence as LensEvidenceCard,
].map((source) => [source.orianeId, source]));

function attribute(id: string, kind: VerifiedAttribute["kind"], excerpt: string, observation: string, timestampSeconds: number | null): VerifiedAttribute {
  return { id, kind, excerpt, observation, timestampSeconds };
}

const bbc = {
  requiredAttributes: [
    attribute("bbc-spaceship", "transcript", "a recreation of a model Matt designed many years ago for a science series", "The presenter shows spacecraft models made for a science series.", 297.24),
    attribute("bbc-table", "visual", "317.4", "The model airlock has visible pipework and kit parts.", 317.4),
  ],
  explanation: "BBC Archive shows a real model spacecraft and explains how kit parts became the large-scale Red Dwarf airlock.",
} satisfies NonNullable<Mission["supportingEvidenceByOrianeId"][string]>;

const visualAction = {
  id: "compare-workbenches", mode: "visual", label: "Compare models and workbenches",
  query: "small model cars and a miniature bridge on a filmmaking workbench",
} as const;
const decoys = {
  cnt_afacafa86319074bb6cc106938bd: "The video discusses legislation, not filmmaking or model construction.",
  cnt_2eb0e7e622cf4b31a41f91955951: "This is a concert promotion. The effects tag does not verify model work.",
  cnt_2b47bab6293b2fff1e08fee30d12: "The Titanic caption claims a model build, but the search card lacks independently reviewed footage of the build. The claim alone is not proof.",
  cnt_15c9f8f555fb08c210139fc74789: "The metro caption describes a model, but no reviewed footage establishes that the set was physically built.",
  cnt_7aad3f3d92699319f1e40bcd6c27: "Good corroboration for the Taxi remake, but the same creator and build are not a second independent example.",
  cnt_ea92f1d821257434a7fc55ffe46d: "This is about designing experiences for theme-park guests, not filming a screen illusion.",
  cnt_875c1a7a6dd05d2cf31bd17c2029: "A fan builds a display inspired by Cars; this does not show how filmmakers shot the movie.",
};

export const flagshipMission: Mission = {
  id: flagshipMissionId,
  title: "The Miniature Alibi",
  briefing: "A film-news clip shows a wearable monster suit. That proves a costume was built, but a studio claims crews can build whole environments and vehicles to fool a camera. Find two independent examples that prove how.",
  question: "What filmmaking technique makes a vehicle or environment look full-sized on screen by filming something physically smaller?",
  initialEvidence: initialEvidence as LensEvidenceCard,
  actions: [
    { id: "scan-effects", label: "Search the effects credits", query: "practical effects", mode: "text" },
    { id: "trace-build", label: "Trace what was built on set", query: "miniature set", mode: "text" },
    visualAction,
  ],
  skill: "deduction",
  acceptedAnswer: { text: "Filming physical scale models (miniature effects)", aliases: [
    "miniatures", "miniature effects", "practical miniature effects", "scale models", "scale modeling", "scale modelling",
    "physical scale models", "physical miniatures", "filming miniatures", "filming scale models", "filming physical scale models", "model miniatures",
    "miniature filmmaking", "miniature model", "miniature models", "miniature practical effects", "miniature sets",
  ] },
  minimumSupportingSources: 2,
  supportingEvidenceByOrianeId: {
    [sourceIds.taxi]: {
      requiredAttributes: [
        attribute("taxi-scale", "caption", "shot using 1/18 scale miniatures", "The Taxi remake was shot with 1/18-scale miniatures.", null),
        attribute("taxi-bridge", "visual", "21.44", "People are lifting sections of a model bridge in the making-of frame.", 21.44),
      ],
      explanation: "MiniaturesFX reports shooting the Taxi remake with 1/18-scale models; the 0:21 frame shows crew members handling sections of the bridge.",
    },
    [sourceIds.corridor]: {
      requiredAttributes: [
        attribute("corridor-scale", "transcript", "Put in ladders or hatches or rivets", "Ladders, hatches and rivets sell the scale of the model.", 247.694),
        attribute("corridor-kit", "visual", "249.05", "A hand holds plastic kit parts used for model details.", 249.05),
      ],
      explanation: "Corridor Crew shows physical kit parts at 4:09 as the ILM modelmaker explains how ladders and rivets communicate scale.",
    },
    [sourceIds.bbc]: bbc,
  },
  decoyNotesByOrianeId: {
    ...decoys,
    [initialEvidence.orianeId]: "A practical suit can be worn by a performer; it does not establish the use of miniature sets or vehicles.",
  },
};

export const lensLessonMission: Mission = {
  id: lensLessonMissionId,
  title: "A Match Is Not Proof",
  briefing: "A model bridge looks remarkable in a film remake. Use visual search to find an independent clip that shows physical models made for television, not a model of something from a movie.",
  question: "Which result establishes that the models were made for a television production?",
  initialEvidence: verifiedSources.get(sourceIds.taxi)!,
  actions: [visualAction],
  skill: "discovery",
  acceptedAnswer: { text: "BBC Archive", aliases: [
    "BBC", "Building Dioramas and Models", "1990 Building Dioramas and Models", verifiedSources.get(sourceIds.bbc)?.title ?? "",
    "Techno", "Red Dwarf",
  ] },
  minimumSupportingSources: 1,
  supportingEvidenceByOrianeId: { [sourceIds.bbc]: bbc },
  decoyNotesByOrianeId: { ...decoys, [sourceIds.taxi]: "This is the starting example, not an independent television-production source." },
};

export const observationTerms: Readonly<Record<string, readonly RegExp[]>> = {
  [sourceIds.taxi]: [/\b1\s*[/:-]\s*18\b|\bone[ -]eighteenth\b/, /\bbridge\b.*\b(models?|miniatures?|sections?|lift\w*|hold\w*|pieces?)\b|\b(models?|miniatures?|sections?|lift\w*|hold\w*|pieces?)\b.*\bbridge\b/],
  [sourceIds.corridor]: [/\b(ladders?|hatches?|rivets?|kit[ -]?bash\w*|(?:model )?kit[ -]parts|plastic (?:parts|components|pieces))\b/],
  [sourceIds.bbc]: [
    /\b(red dwarf|spaceships? of the mind|model (?:spacecraft|spaceships?)|plastic (?:pipework|pipes)|kit[ -]parts|model airlock)\b/,
    /\bmodels?\b.*\b(?:science[ -](?:fiction[ -])?series|spacecraft|spaceships?)\b|\b(?:science[ -](?:fiction[ -])?series|spacecraft|spaceships?)\b.*\bmodels?\b/,
  ],
};
