"use client";

import { ArrowRight, Crosshair, FileText, MagnifyingGlass, PushPin, X } from "@phosphor-icons/react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { fetchMission, observationLimit, queryLimit, searchLens, submitTheory, theoryLimit } from "@/lib/academy/mission-client";
import type { DeductionResult, LensError, LensEvidenceCard, LensSearchRequest, LensSearchResponse, MissionBrief, Skill, SkillAward } from "@/lib/contracts/index";
import { skillNames } from "@/lib/mastery/progress";
import { Press } from "../v2/press";
import { LessonActions, type RewardStatistics } from "./lesson-chrome";
import { EvidenceCard, EvidenceInspector } from "./mission-evidence";
import { TheoryFeedback } from "./theory-feedback";

const errorHeadings: Record<LensError["kind"], string> = {
  quota: "Search allowance reached", timeout: "The request timed out",
  upstream: "Service unavailable", invalid: "Check this request", offline: "Lead not cached",
};

export function MissionLesson({ id, skill, awards, discoveryTarget, onResult, onStep, onComplete }: {
  id: string; skill: Skill; awards: readonly SkillAward[]; discoveryTarget?: number;
  onResult: (result: DeductionResult, complete: boolean) => void;
  onStep: (step: number) => void;
  onComplete: (stats: RewardStatistics) => void;
}) {
  const [state, setState] = useState<{ mission: MissionBrief } | { error: LensError } | null>(null);
  const [retries, retry] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    void fetchMission(id, controller.signal).then((response) => {
      if (!controller.signal.aborted) setState(response.ok ? { mission: response.data } : { error: response.error });
    });
    return () => controller.abort();
  }, [id, retries]);
  if (!state) return <div className="academy-panel" role="status"><p>Opening the mission brief…</p></div>;
  if ("error" in state) return <Failure error={state.error} onRetry={() => { setState(null); retry(retries + 1); }} />;
  return <Investigation mission={state.mission} skill={skill} awards={awards} discoveryTarget={discoveryTarget}
    onResult={onResult} onStep={onStep} onComplete={onComplete} />;
}

function Failure({ error, onRetry }: { error: LensError; onRetry?: () => void }) {
  return <div className="academy-error" role="alert">
    <strong>{errorHeadings[error.kind]}</strong><p>{error.message}</p>
    {onRetry && <Press className="v2-button subtle" onClick={onRetry}>Retry request</Press>}
  </div>;
}

function Investigation({ mission, skill, awards, discoveryTarget, onResult, onStep, onComplete }: {
  mission: MissionBrief; skill: Skill; awards: readonly SkillAward[]; discoveryTarget?: number;
  onResult: (result: DeductionResult, complete: boolean) => void;
  onStep: (step: number) => void; onComplete: (stats: RewardStatistics) => void;
}) {
  const initial = mission.initialEvidence;
  const [cards, setCards] = useState<readonly LensEvidenceCard[]>([]);
  const [pins, setPins] = useState<readonly string[]>([initial.orianeId]);
  const [rejected, setRejected] = useState<readonly string[]>([]);
  const [selected, setSelected] = useState<readonly string[]>([]);
  const [inspect, setInspect] = useState<LensEvidenceCard | null>(null);
  const [query, setQuery] = useState("");
  const [theory, setTheory] = useState("");
  const [observation, setObservation] = useState("");
  const [searchState, setSearchState] = useState<
    { kind: "pending"; label: string } | { kind: "success"; data: LensSearchResponse } |
    { kind: "error"; error: LensError; input: LensSearchRequest; label: string } | null>(null);
  const [deduction, setDeduction] = useState<{ result: DeductionResult; complete: boolean; evidenceUsed: number } | null>(null);
  const [submitError, setSubmitError] = useState<LensError | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const searchRequest = useRef<AbortController | null>(null);
  const deductionRequest = useRef<AbortController | null>(null);
  const verdictHeading = useRef<HTMLHeadingElement>(null);
  const composeHeading = useRef<HTMLHeadingElement>(null);
  useEffect(() => () => {
    searchRequest.current?.abort();
    deductionRequest.current?.abort();
  }, []);
  const busy = searchState?.kind === "pending";
  const byId = new Map([initial, ...cards].map((card) => [card.orianeId, card]));
  const pinned = pins.flatMap((id) => { const card = byId.get(id); return card ? [card] : []; });
  const titleFor = (id: string) => byId.get(id)?.title || byId.get(id)?.creator || "Unrecognized evidence";
  const togglePin = (id: string) => {
    if (pins.includes(id)) {
      setPins(pins.filter((pin) => pin !== id));
      setSelected(selected.filter((item) => item !== id));
    } else {
      setPins([...pins, id]);
      setRejected(rejected.filter((item) => item !== id));
    }
  };
  const toggleReject = (id: string) => {
    if (rejected.includes(id)) setRejected(rejected.filter((item) => item !== id));
    else {
      setRejected([...rejected, id]);
      setPins(pins.filter((item) => item !== id));
      setSelected(selected.filter((item) => item !== id));
    }
  };
  const search = async (input: LensSearchRequest, label: string) => {
    if (searchRequest.current || deductionRequest.current) return;
    const controller = new AbortController();
    searchRequest.current = controller;
    setSearchState({ kind: "pending", label });
    const result = await searchLens(input, controller.signal);
    if (controller.signal.aborted) return;
    searchRequest.current = null;
    if (!result.ok) return setSearchState({ kind: "error", error: result.error, input, label });
    setCards((previous) => [...new Map([...previous, ...result.data.results.filter(({ orianeId }) =>
      orianeId !== initial.orianeId)].map((card) => [card.orianeId, card])).values()]);
    setSearchState({ kind: "success", data: result.data });
    if (result.data.results.length) onStep(2);
  };
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!theory.trim() || !observation.trim() || deductionRequest.current || searchRequest.current) return;
    const controller = new AbortController();
    deductionRequest.current = controller;
    setSubmitting(true);
    setSubmitError(null);
    const response = await submitTheory(mission.id, { theory: theory.trim(), evidenceIds: selected, observation: observation.trim() }, controller.signal);
    if (controller.signal.aborted) return;
    deductionRequest.current = null;
    setSubmitting(false);
    if (!response.ok) return setSubmitError(response.error);
    const found = new Set(cards.map(({ orianeId }) => orianeId));
    const relevant = new Set(response.data.evidenceVerdicts.filter(({ orianeId, status }) =>
      status === "supporting" && found.has(orianeId) && selected.includes(orianeId)).map(({ orianeId }) => orianeId));
    const complete = discoveryTarget === undefined ? response.data.outcome === "full" : relevant.size >= discoveryTarget;
    onResult(response.data, complete);
    onStep(3);
    setDeduction({ result: response.data, complete, evidenceUsed: selected.length });
    requestAnimationFrame(() => verdictHeading.current?.focus());
  };

  if (deduction) return <TheoryFeedback result={deduction.result} complete={deduction.complete} skill={skill} awards={awards}
    discovery={discoveryTarget !== undefined} titleFor={titleFor} heading={verdictHeading}
    onRetry={() => { setDeduction(null); onStep(cards.length ? 2 : 1); requestAnimationFrame(() => composeHeading.current?.focus()); }}
    onComplete={() => onComplete({ accuracy: deduction.result.outcome === "full" ? "100%" : "Not proven", evidenceUsed: deduction.evidenceUsed })} />;

  return <div className="academy-mission">
    <section className="academy-panel academy-mission-brief">
      <span className="academy-kicker"><FileText size={18} aria-hidden /> Mission brief · {skillNames[mission.skill]}</span>
      <h2>{mission.title}</h2><p>{mission.briefing}</p><p className="academy-question">{mission.question}</p>
      <EvidenceCard item={initial} heading="Starting evidence" pinned={pins.includes(initial.orianeId)} inspect={() => setInspect(initial)}
        pin={() => togglePin(initial.orianeId)} />
    </section>
    <section className="academy-panel academy-tool" aria-label="Oriane Detective Lens">
      <span className="academy-kicker"><Crosshair size={20} aria-hidden /> Oriane Detective Lens</span>
      <h2>Follow a lead.</h2>
      <div className="v2-chips" aria-label="Investigative actions">{mission.actions.map((action) =>
        <Press key={action.id} disabled={busy || submitting} onClick={() => void search({ missionId: mission.id, actionId: action.id }, action.label)}>{action.label}</Press>)}</div>
      <form className="academy-search" onSubmit={(event) => {
        event.preventDefault();
        if (query.trim()) void search({ missionId: mission.id, mode: "text", query: query.trim() }, query.trim());
      }}>
        <label htmlFor="lens-query">Or search by a specific detail</label>
        <div><input id="lens-query" value={query} maxLength={queryLimit} onChange={(event) => setQuery(event.target.value)} />
          <Press type="submit" className="v2-button" disabled={!query.trim() || busy || submitting}><MagnifyingGlass size={19} aria-hidden /> Search</Press></div>
      </form>
      {searchState?.kind === "pending" && <p role="status" className="academy-search-status"><strong>Checking lead:</strong> {searchState.label}</p>}
      {searchState?.kind === "error" && <Failure error={searchState.error} onRetry={
        searchState.error.kind === "invalid" || searchState.error.kind === "offline"
          ? undefined : () => void search(searchState.input, searchState.label)} />}
      {searchState?.kind === "success" && <div className="academy-search-summary" role="status">
        <span className="academy-source">{searchState.data.source === "live" ? "Live Oriane" : searchState.data.replay ? "Replay" : "Oriane cache"}</span>
        <p><strong>Query:</strong> {searchState.data.query} · {searchState.data.mode} search</p>
        {searchState.data.source === "cache" && <p>Cached <time dateTime={searchState.data.cachedAt}>{searchState.data.cachedAt.replace("T", " ").replace(/\.\d{3}Z$|Z$/, " UTC")}</time></p>}
        <p>{searchState.data.results.length} returned · {searchState.data.creditsCharged} credits {searchState.data.source === "live" && searchState.data.creditsEstimated ? "estimated" : "charged"} · {searchState.data.remainingQuota} credits left</p>
        {!searchState.data.results.length && <p>No matches for this lead. Try a more specific visible detail.</p>}
      </div>}
    </section>
    {cards.length > 0 && <section className="academy-panel academy-candidates">
      <h2>Discovered evidence</h2><p>Inspect each source. Pin useful leads and set distractions aside.</p>
      <div>{cards.map((item) => <EvidenceCard key={item.orianeId} item={item} pinned={pins.includes(item.orianeId)}
        rejected={rejected.includes(item.orianeId)} inspect={() => setInspect(item)} pin={() => togglePin(item.orianeId)}
        reject={() => toggleReject(item.orianeId)} />)}</div>
    </section>}
    <section className="academy-panel academy-board">
      <span className="academy-kicker"><PushPin size={18} aria-hidden /> Evidence board</span>
      <h2>Choose your support.</h2>
      <p>Pin promising sources, then select only the ones that support your theory.</p>
      {pinned.length ? <div className="academy-pins">{pinned.map((card) =>
        <div key={card.orianeId}><label><input type="checkbox" checked={selected.includes(card.orianeId)}
          onChange={(event) => setSelected(event.target.checked ? [...selected, card.orianeId] : selected.filter((id) => id !== card.orianeId))} />
          {titleFor(card.orianeId)}</label>
          <button type="button" className="v2-text" aria-label={`Unpin ${titleFor(card.orianeId)}`} onClick={() => togglePin(card.orianeId)}><X size={17} /></button>
        </div>)}</div> : <p>No evidence pinned yet.</p>}
    </section>
    <form className="academy-panel academy-composer" onSubmit={submit}>
      <h2 ref={composeHeading} tabIndex={-1}>Make your case.</h2>
      {discoveryTarget !== undefined && <p>To complete this lesson, include at least {discoveryTarget} relevant source found with the Lens.</p>}
      <label>Your theory<input required maxLength={theoryLimit} value={theory} onChange={(event) => setTheory(event.target.value)} /></label>
      <label>What did you observe?<textarea required maxLength={observationLimit} rows={3} value={observation} onChange={(event) => setObservation(event.target.value)} /></label>
      <p>{selected.length ? `${selected.length} supporting source${selected.length === 1 ? "" : "s"} selected` : "No supporting evidence selected."}</p>
      <LessonActions tone={submitError ? "incorrect" : undefined} title={submitError ? errorHeadings[submitError.kind] : undefined} detail={submitError?.message}>
        <Press className="v2-button" type="submit" disabled={submitting || busy || !theory.trim() || !observation.trim()}>
          {submitting ? "Checking deduction…" : submitError ? "Retry deduction" : "Submit theory"} <ArrowRight size={20} aria-hidden />
        </Press>
      </LessonActions>
      {submitting && <p className="v2-sr" role="status">Checking your theory and evidence.</p>}
    </form>
    {inspect && <EvidenceInspector key={inspect.orianeId} item={inspect} close={() => setInspect(null)} />}
  </div>;
}
