"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Check, DotsSixVertical, Lightbulb, Play, PushPin, X } from "@phosphor-icons/react";
import { useRef, useState } from "react";
import { requestHint, submitDeduction } from "@/app/play/cases/actions";
import { exhibitLabel, moveExhibit, type InvestigationCase, type Resolution } from "@/lib/game/investigation";
import { recordCompletion, saveDraft, usePlayer, usePlayerReady, type Draft } from "@/lib/player/local";
import { earnedXp } from "@/lib/player/progress";
import { Mark, names, Poster, readable } from "./pieces";
import { caseLight } from "./art";
import { ComparisonBoard, InspectionFrame } from "./inspection";
import { Press } from "./press";
import { Result } from "./result";

export function Investigation({ entry }: { entry: InvestigationCase }) {
  const player = usePlayer();
  const ready = usePlayerReady();
  const [result, setResult] = useState<{ data: Resolution; xp: number; choice: string } | null>(null);
  const [playing, setPlaying] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [dragged, setDragged] = useState<string | null>(null);
  const touchStart = useRef<number | null>(null);
  const stepHeading = useRef<HTMLHeadingElement>(null);
  const draft = player.drafts[entry.id];
  const timeWarp = entry.mechanic === "time-warp";
  const eagleEye = entry.mechanic === "eagle-eye";
  const oddOneOut = entry.mechanic === "odd-one-out";
  const evidenceKeys = entry.evidence.map(({ key }) => key);
  const fallback: Draft = { active: 0, pins: [], choice: "", order: evidenceKeys, hints: [], guessing: false };
  const state = draft ?? fallback;
  const active = Math.min(state.active, entry.evidence.length - 1);
  const item = entry.evidence[active];
  const order = state.order.length === evidenceKeys.length && evidenceKeys.every((key) => state.order.includes(key)) ? state.order : evidenceKeys;
  const change = (changes: Partial<Draft>) => saveDraft(entry.id, { ...state, ...changes });
  const togglePin = (key: string) => change({ pins: state.pins.includes(key)
    ? state.pins.filter((pin) => pin !== key) : [...state.pins, key] });
  const focusStep = () => {
    window.scrollTo({ top: 0, behavior: "instant" });
    requestAnimationFrame(() => stepHeading.current?.focus());
  };
  const pick = (index: number) => {
    if (index < 0 || index >= entry.evidence.length || index === active) return;
    setPlaying(false);
    setImageFailed(false);
    change({ active: index });
  };
  const move = (key: string, target: number) => {
    const previous = order.indexOf(key);
    if (target === previous || target < 0 || target >= order.length || previous < 0) return;
    change({ order: moveExhibit(order, previous, target) });
    setNotice(`${exhibitLabel(evidenceKeys.indexOf(key))} moved to position ${target + 1}.`);
  };
  const hint = async () => {
    setBusy(true);
    setError("");
    try {
      const text = await requestHint(entry.id, state.hints.length);
      if (!text) setError("This hint isn’t available.");
      else change({ hints: [...state.hints, text] });
    } catch { setError("Couldn’t load the hint. Try again."); }
    finally { setBusy(false); }
  };
  const submit = async () => {
    setBusy(true);
    setError("");
    try {
      const data = await submitDeduction(entry.id, timeWarp ? { order } : { choice: state.choice });
      if (!data) { setError("That deduction could not be checked. Try again."); return; }
      const xp = player.attempts.some(({ caseId }) => caseId === entry.id) ? 0 : earnedXp(data.correct, state.hints.length);
      recordCompletion({ caseId: entry.id, completedAt: new Date().toISOString(), correct: data.correct, xp });
      setResult({ data, xp, choice: state.choice });
      focusStep();
    } catch { setError("Couldn’t check your deduction. Your draft is saved; try again."); }
    finally { setBusy(false); }
  };
  const guessing = !!draft?.guessing && !oddOneOut;
  const locking = guessing || oddOneOut;
  return <main className="v2 v2-investigation" style={caseLight(entry)}>
    <header className="v2-top"><Mark /><Link className="v2-text" href="/play"><ArrowLeft size={16} /> Case desk</Link></header>
    {!ready ? <div className="v2-play-body"><p role="status">Opening investigation…</p></div> : result ?
      <Result entry={entry} result={result.data} xp={result.xp} heading={stepHeading}
        choice={eagleEye || oddOneOut ? result.choice : undefined} /> : !draft ?
      <div className="v2-play-body v2-brief">
        <Poster entry={entry} />
        <div className="v2-play-heading"><p>{names[entry.mechanic]} · {readable(entry.difficulty)}</p><h1 ref={stepHeading} tabIndex={-1}>{entry.title}</h1>
          <p>{entry.briefing}</p>
          <button className="v2-button" onClick={() => { change({}); focusStep(); }}>Open investigation <ArrowRight size={21} /></button>
        </div>
      </div> :
      <div className="v2-play-body">
        <div className="v2-play-heading"><p>{names[entry.mechanic]} · {guessing ? "Deduction" : "Investigation"}</p>
          <h1 ref={stepHeading} tabIndex={-1}>{guessing ? (timeWarp ? "Build the timeline." :
            eagleEye ? "Name the detail." : "Choose your theory.") : entry.title}</h1>
          <p>{entry.question}</p>{timeWarp && <p className="v2-sealed">Upload dates are sealed until you lock in</p>}
        </div>
        {oddOneOut ? <ComparisonBoard entry={entry} choice={state.choice} pins={state.pins}
          choose={(choice) => change({ choice })} togglePin={togglePin} /> : guessing ? timeWarp ? <>
          <p>Put the first upload at the top. Drag a handle or use the arrow buttons.</p>
          <ol className="v2-timeline" aria-label="Timeline from oldest to newest">
            {order.map((key, index) => {
              const original = evidenceKeys.indexOf(key);
              const exhibit = entry.evidence[original];
              return <li key={key} data-order-position={index} data-dragged={dragged === key}
                onDragOver={(event) => event.preventDefault()} onDrop={(event) => {
                  event.preventDefault();
                  move(event.dataTransfer.getData("text/plain"), index);
                  setDragged(null);
                }}>
                <span className="v2-drag" aria-hidden draggable
                  onDragStart={(event) => { event.dataTransfer.setData("text/plain", key); event.dataTransfer.effectAllowed = "move"; setDragged(key); }}
                  onDragEnd={() => setDragged(null)}
                  onPointerDown={(event) => {
                    if (event.pointerType !== "touch") return;
                    event.currentTarget.setPointerCapture(event.pointerId);
                    setDragged(key);
                  }}
                  onPointerUp={(event) => {
                    if (event.pointerType !== "touch") return;
                    const target = document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>("[data-order-position]");
                    if (target) move(key, Number(target.dataset.orderPosition));
                    setDragged(null);
                  }} onPointerCancel={() => setDragged(null)}><DotsSixVertical size={22} weight="bold" /></span>
                <span className="v2-order-number">{index + 1}</span><span><strong>{exhibitLabel(original)}</strong><small>{exhibit.clue}</small></span>
                <div className="v2-order-buttons">
                  <button type="button" disabled={index === 0} aria-label={`Move ${exhibitLabel(original)} up`} onClick={() => move(key, index - 1)}><ArrowUp size={19} /></button>
                  <button type="button" disabled={index === order.length - 1} aria-label={`Move ${exhibitLabel(original)} down`} onClick={() => move(key, index + 1)}><ArrowDown size={19} /></button>
                </div>
              </li>;
            })}
          </ol><p className="v2-sr" role="status">{notice}</p>
        </> : <div className="v2-options v2-theories" role="group" aria-label={eagleEye ? "Visual details" : "Theories"}>{entry.options.map((option) =>
          <Press key={option} aria-pressed={state.choice === option} onClick={() => change({ choice: option })}>
            <span><strong>{option}</strong></span>{state.choice === option && <Check size={21} />}
          </Press>)}</div> : item ? <div className="v2-evidence-layout">
          {eagleEye ? <InspectionFrame key={item.key} item={item} label={exhibitLabel(active)} /> :
          <div className="v2-media" onTouchStart={(event) => { touchStart.current = event.touches[0].clientX; }}
            onTouchEnd={(event) => {
              const delta = event.changedTouches[0].clientX - (touchStart.current ?? event.changedTouches[0].clientX);
              if (Math.abs(delta) >= 48) pick(active + (delta < 0 ? 1 : -1));
              touchStart.current = null;
            }}>
            {playing && item.playbackUrl ? <iframe src={item.playbackUrl} title={`${exhibitLabel(active)} video`} allow="autoplay; fullscreen" allowFullScreen /> :
              item.thumbnailUrl && !imageFailed ? <Image src={item.thumbnailUrl} alt={`Reviewed still for ${exhibitLabel(active)}`}
                width={700} height={440} unoptimized onError={() => setImageFailed(true)} /> :
              <p>Still unavailable. Use the field note.</p>}
          </div>}
          <div className="v2-filmstrip" role="group" aria-label="Evidence navigation">
            {entry.evidence.map(({ key, thumbnailUrl }, index) => <Press key={key} aria-pressed={active === index} onClick={() => pick(index)}>
              {thumbnailUrl && index !== active ? <Image className="v2-film-image" src={thumbnailUrl} alt="" width={132} height={84} unoptimized /> :
                <span aria-hidden className="v2-film-current">{String(index + 1).padStart(2, "0")}</span>}
              <span>{state.pins.includes(key) && <PushPin size={14} weight="fill" aria-label="Pinned" />}{exhibitLabel(index)}</span>
            </Press>)}
          </div>
          <section className="v2-fieldnote">
            <span className="v2-evidence-label">{eagleEye ? "Visual field notes" : "Evidence field notes"}</span>
            <h2>{exhibitLabel(active)}</h2><p>{item.clue ?? "This clue is sealed until the reveal."}</p>
            {item.platform && <p>{readable(item.platform)}{item.cueSeconds !== undefined && ` · Cue ${Math.floor(item.cueSeconds / 60)}:${String(item.cueSeconds % 60).padStart(2, "0")}`}</p>}
            {item.playbackUrl ? <button className="v2-text" onClick={() => setPlaying(!playing)}><Play size={16} /> {playing ? "Return to still" : "Play video"}</button> :
              <p>Original playback and source details unlock after your deduction.</p>}
            <Press className="v2-button subtle" aria-pressed={state.pins.includes(item.key)}
              onClick={() => togglePin(item.key)}>
              <PushPin size={18} weight={state.pins.includes(item.key) ? "fill" : "regular"} /> {state.pins.includes(item.key) ? "Unpin clue" : "Pin clue"}
            </Press>
            <p>{active + 1} of {entry.evidence.length} exhibits · {state.pins.length} pinned</p>
          </section>
        </div> : <p>No evidence is available for this case.</p>}
        {state.pins.length > 0 && guessing && <details className="v2-inventory"><summary><PushPin size={18} /> Pinned clues ({state.pins.length})</summary>
          <ul>{entry.evidence.filter(({ key }) => state.pins.includes(key)).map(({ key, clue }) => <li key={key}>{clue}</li>)}</ul></details>}
        {state.hints.length > 0 && <div className="v2-hints" aria-live="polite">{state.hints.map((text, index) => <p key={index}><strong>Hint {index + 1}:</strong> {text}</p>)}</div>}
        {error && <p className="v2-error" role="alert"><X size={17} /> {error}</p>}
        <div className="v2-case-actions">
          {guessing && <button className="v2-button subtle" disabled={busy} onClick={() => { change({ guessing: false }); focusStep(); }}><ArrowLeft size={18} /> Evidence</button>}
          {state.hints.length < entry.hintCount && <button className="v2-button subtle" type="button" onClick={hint} disabled={busy}><Lightbulb size={18} /> Hint <small>−20 XP</small></button>}
          {locking ? <Press className="v2-button" disabled={busy || (!timeWarp && !state.choice)} onClick={submit}>Lock in <Check size={20} /></Press> :
            <button className="v2-button" type="button" disabled={busy || !item} onClick={() => { change({ guessing: true }); focusStep(); }}>
              {timeWarp ? "Order clips" : eagleEye ? "Name the detail" : "Make a guess"} <ArrowRight size={20} /></button>}
        </div>
      </div>}
  </main>;
}
