"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useReducer, useRef, useState, useSyncExternalStore } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Crosshair, Eye, FilmSlate, Fire, Flag, GlobeHemisphereWest, Lightbulb, Play, ShareNetwork, X } from "@phosphor-icons/react";
import { modes, type Case, type EvidenceItem } from "@/lib/contracts";
import { currentStreak, gameReducer, hintCost, initialState, maxScore, readAttempts, recordAttempt, storageKey } from "@/lib/game";
import { utcDate } from "@/lib/cases";

const date = (iso: string) => new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" }).format(new Date(iso));
const views = new Intl.NumberFormat("en");
const phases = ["Briefing", "Evidence", "Answer", "Resolution"];
const platforms = { youtube: "YouTube", tiktok: "TikTok", instagram: "Instagram" };
const attemptsChanged = "casefile:attempts";

function subscribeToAttempts(listener: () => void) {
  window.addEventListener("storage", listener);
  window.addEventListener(attemptsChanged, listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener(attemptsChanged, listener);
  };
}

function attemptsSnapshot() {
  try { return localStorage.getItem(storageKey) ?? "[]"; } catch { return "[]"; }
}

function EvidenceViewer({ item, index }: { item: EvidenceItem; index: number }) {
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const label = `Evidence ${String(index + 1).padStart(2, "0")}`;
  const cue = `${Math.floor(item.cueSeconds / 60)}:${String(item.cueSeconds % 60).padStart(2, "0")}`;
  return <article className="evidence-panel">
    <div className="media">
      {playing && !failed && item.playbackUrl ?
        <iframe title={`${label} — ${platforms[item.platform]} video by @${item.creator}`} src={item.playbackUrl}
          onError={() => setFailed(true)} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen /> :
        <>
          {item.thumbnailUrl && !imageFailed &&
            <Image src={item.thumbnailUrl} alt={`Preview of ${label.toLowerCase()}`} fill unoptimized sizes="(max-width: 760px) 100vw, 690px" onError={() => setImageFailed(true)} referrerPolicy="no-referrer" />}
          {item.playbackUrl && !failed ? <button className="play" onClick={() => setPlaying(true)} aria-label={`Load ${label.toLowerCase()} player`}><Play size={31} weight="fill" /></button> :
            <span className="media-note"><FilmSlate size={30} /> Player unavailable</span>}
        </>}
    </div>
    <div className="evidence-info">
      <div className="evidence-meta"><span className="eyebrow">{label} / {platforms[item.platform]}</span><span className="source-id" title="Oriane source identifier">{item.orianeId}</span></div>
      <p className="clue">{item.clue}</p>
      <div className="meta-row"><span>@{item.creator}</span><time dateTime={item.publishedAt}>{date(item.publishedAt)}</time><span><Eye size={17} /> {views.format(item.views)} views</span><span>Cue {cue}</span></div>
      <div className="source-row"><span>Video not playing? The clue above still counts. Originals may contain spoilers.</span>{playing && <button className="text-button" onClick={() => setPlaying(false)}>Return to still</button>}<a href={item.url} target="_blank" rel="noreferrer">Open original <ArrowUpRight size={15} /></a></div>
    </div>
  </article>;
}

export function Investigation({ dossier }: { dossier: Case }) {
  const [state, dispatch] = useReducer(gameReducer, initialState);
  const savedAttempts = useSyncExternalStore(subscribeToAttempts, attemptsSnapshot, () => "[]");
  const [shareStatus, setShareStatus] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const first = useRef(true);
  const reduced = useReducedMotion();

  useEffect(() => {
    const previous = readAttempts({ getItem: () => savedAttempts }).find((item) => item.caseId === dossier.id);
    if (previous) dispatch({ type: "restore", result: previous });
  }, [dossier.id, savedAttempts]);

  useEffect(() => {
    if (first.current) { first.current = false; return; }
    heading.current?.focus();
  }, [state.stage]);

  useEffect(() => {
    if (state.stage !== "reveal") return;
    try {
      const attempts = recordAttempt(readAttempts(localStorage), state.result);
      localStorage.setItem(storageKey, JSON.stringify(attempts));
      window.dispatchEvent(new Event(attemptsChanged));
    } catch { /* finishing a case never requires persistent storage */ }
  }, [state]);

  const step = state.stage === "briefing" ? 0 : state.stage === "evidence" ? 1 : state.stage === "answer" ? 2 : 3;
  const streak = state.stage === "results" ? currentStreak(recordAttempt(readAttempts({ getItem: () => savedAttempts }), state.result)) : 0;
  const title = state.stage === "briefing" ? dossier.title : state.stage === "evidence" ? "Examine the evidence."
    : state.stage === "answer" ? "Name the location." : state.stage === "reveal" ? dossier.choices[dossier.answerIndex] : "Case report.";

  function shareText() {
    if (state.stage !== "results") return "";
    const { result } = state;
    return `CASEFILE · ${dossier.title}\n${result.correct ? "Solved" : "Case closed"} · ${result.score}/${maxScore} points · ${result.hints} hint${result.hints === 1 ? "" : "s"}\n${window.location.href}`;
  }

  async function share() {
    const text = shareText();
    try {
      if (navigator.share) { await navigator.share({ title: "CASEFILE result", text }); return; }
      await navigator.clipboard.writeText(text);
      setShareStatus("Result copied to clipboard.");
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) setShareStatus("Sharing unavailable. You can download the card instead.");
    }
  }

  function downloadCard() {
    if (state.stage !== "results") return;
    const canvas = document.createElement("canvas");
    canvas.width = 1200; canvas.height = 630;
    const ctx = canvas.getContext("2d");
    if (!ctx) { setShareStatus("Couldn’t create the card. You can still share your result as text."); return; }
    const gradient = ctx.createLinearGradient(0, 0, 1200, 630);
    gradient.addColorStop(0, "#ffcae8");
    gradient.addColorStop(.53, "#ded1ff");
    gradient.addColorStop(1, "#dcffc0");
    ctx.fillStyle = gradient; ctx.fillRect(0, 0, 1200, 630);
    ctx.strokeStyle = "#271b32"; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(31, 31, 1138, 568, 36); ctx.stroke();
    ctx.fillStyle = "#271b32"; ctx.font = "700 30px sans-serif"; ctx.fillText("CASEFILE.  ✦  CASE REPORT", 75, 109);
    ctx.font = "900 67px system-ui"; ctx.fillText(dossier.title, 75, 260, 1050);
    ctx.font = "900 82px system-ui"; ctx.fillText(`${state.result.score} / ${maxScore}`, 75, 386);
    ctx.font = "600 27px sans-serif";
    ctx.fillText(`${state.result.correct ? "Solved" : "Case closed"} · ${state.result.hints} hints used`, 75, 465);
    ctx.fillText("Real videos. Hidden clues. Infinite mysteries.", 75, 551);
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png"); a.download = `casefile-${dossier.id}.png`; a.click();
    setShareStatus("Result card downloaded.");
  }

  return <main className="site-width game-shell case-theme">
    <Link className="back-link" href="/"><ArrowLeft size={16} /> Back to case desk</Link>
    <ol className="progress" aria-label="Investigation progress">{phases.map((name, index) =>
      <li key={name} aria-current={step === index ? "step" : undefined} className={index <= step ? "active" : ""}><span>0{index + 1}</span> {name}</li>)}</ol>
    <motion.section key={state.stage} initial={reduced ? false : { opacity: 0, y: 9 }} animate={{ opacity: 1, y: 0 }}
      transition={{ duration: state.stage === "reveal" ? .55 : .22 }}>
      <p className="eyebrow"><span className="status-dot" /> {state.stage === "reveal" ? state.result.correct ? "CASE SOLVED" : "LOCATION REVEALED" : `${modes[dossier.mode]} / ${date(dossier.releaseDate)}`}</p>
      <h1 ref={heading} tabIndex={-1}>{title}</h1>

      {state.stage === "briefing" && <div className="briefing">
        <div className="brief-copy"><p>{dossier.briefing}</p><p className="muted">Your objective: identify the one landmark that appears in all three clips.</p>
          <button className="button primary" onClick={() => dispatch({ type: "start" })}>Begin investigation <ArrowRight size={20} /></button></div>
        <aside className="field-notes"><GlobeHemisphereWest size={38} weight="thin" /><p className="eyebrow">MISSION PARAMETERS</p><dl><div><dt>Evidence</dt><dd>03 verified clips</dd></div><div><dt>Base score</dt><dd>{maxScore} points</dd></div><div><dt>Hints</dt><dd>02 optional</dd></div></dl></aside>
      </div>}

      {(state.stage === "evidence" || state.stage === "answer") && <>
        {state.stage === "evidence" ? <>
          <p className="muted game-intro">Look for what the clips have in common. Use the cue to jump to the relevant moment.</p>
          <div className="evidence-grid">
            <EvidenceViewer key={state.evidence} item={dossier.evidence[state.evidence]} index={state.evidence} />
            <aside className="dossier-rail"><p className="eyebrow">CONTACT SHEET / {state.seen.length} OF 3 INSPECTED</p>
              {dossier.evidence.map((item, index) => <button className="evidence-tab" key={item.orianeId} aria-pressed={state.evidence === index}
                onClick={() => dispatch({ type: "inspect", index })}>
                <span className="evidence-index">0{index + 1}</span><span>Evidence 0{index + 1}<small>{platforms[item.platform]}</small></span>{state.seen.includes(index) ? <Check size={18} /> : <ArrowRight size={18} />}
              </button>)}
            </aside>
          </div>
        </> : <fieldset className="choices"><legend className="muted">Which public landmark appears in all three exhibits?</legend>
          {dossier.choices.map((choice, index) => <label className="choice" key={choice}>
            <input type="radio" name="answer" checked={state.selected === index} onChange={() => dispatch({ type: "select", index })} />
            <span className="choice-letter">{String.fromCharCode(65 + index)}</span><span>{choice}</span><Check className="picked" size={20} />
          </label>)}
        </fieldset>}
        <aside className="hints">
          <div className="hint-heading"><Lightbulb size={24} /><div><p className="eyebrow">FIELD ASSISTANCE</p><p>{state.hints} of 2 hints used</p></div></div>
          {state.hints < 2 && <button className="button outline" onClick={() => dispatch({ type: "hint" })}>Reveal hint <small>−{hintCost} pts</small></button>}
          <ol className="hint-list" aria-live="polite">{dossier.hints.slice(0, state.hints).map((hint) => <li key={hint}>{hint}</li>)}</ol>
        </aside>
        <div className="actions game-actions">
          {state.stage === "evidence" ?
            <button className="button primary" onClick={() => dispatch({ type: "answer" })}>Make a guess <ArrowRight size={20} /></button> :
            <><button className="button ghost" onClick={() => dispatch({ type: "back" })}><ArrowLeft size={19} /> Review evidence</button>
              <button className="button primary" disabled={state.selected === null} onClick={() => dispatch({ type: "submit", caseId: dossier.id, correctIndex: dossier.answerIndex, playedOn: utcDate() })}>Lock in answer <Flag size={19} /></button></>}
        </div>
      </>}

      {state.stage === "reveal" && <>
        <div className="verdict">{state.result.correct ? <Check size={22} /> : <X size={22} />} {state.result.correct ? "Your deduction was correct." : `Your guess: ${dossier.choices[state.result.selected]}.`}</div>
        <p className="reveal-copy">{dossier.reveal}</p>
        <div className="reconstruction">{dossier.evidence.map((item, index) => <article key={item.orianeId}><p className="eyebrow">EVIDENCE 0{index + 1}</p><p>{item.relevance}</p></article>)}</div>
        <div className="actions"><button className="button primary" onClick={() => dispatch({ type: "results" })}>View case report <ArrowRight size={19} /></button>
          <a className="button ghost" href={dossier.verificationUrl} target="_blank" rel="noreferrer">About the landmark <ArrowUpRight size={16} /></a></div>
      </>}

      {state.stage === "results" && <>
        <div className="result-card">
          <p className="eyebrow"><Crosshair size={19} /> CASEFILE / DECLASSIFIED</p>
          <h2>{dossier.title}</h2>
          <p className="big-score">{views.format(state.result.score)} <span>/ {views.format(maxScore)} pts</span></p>
          <div className="result-details"><span>{state.result.correct ? <Check size={20} /> : <X size={20} />} {state.result.correct ? "Solved" : "Case closed"}</span>
            <span><Lightbulb size={20} /> {state.result.hints} hints</span><span><Fire size={20} /> {streak} {streak === 1 ? "day" : "days"} streak</span></div>
        </div>
        <div className="actions"><button className="button primary" onClick={share}><ShareNetwork size={19} /> Share result</button>
          <button className="button outline" onClick={downloadCard}>Download card</button><Link className="button ghost" href="/#archive">Explore the archive <ArrowRight size={19} /></Link></div>
        <p className="muted" role="status">{shareStatus}</p>
        <details className="review"><summary>Review the answer</summary><p><strong>{dossier.choices[dossier.answerIndex]}</strong> — {dossier.reveal}</p>
          <ol>{dossier.evidence.map((item) => <li key={item.orianeId}>{item.relevance}</li>)}</ol>
        </details>
      </>}
    </motion.section>
  </main>;
}
