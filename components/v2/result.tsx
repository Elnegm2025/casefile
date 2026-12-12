"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight, DownloadSimple, LinkSimple, Play, ShareNetwork, Sparkle, XCircle } from "@phosphor-icons/react";
import { motion, useReducedMotion } from "motion/react";
import { useState, type RefObject } from "react";
import type { InvestigationCase, Resolution } from "@/lib/game/investigation";
import { readable } from "./pieces";
import { Press } from "./press";

const stamp = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "long", timeZone: "UTC" });

export function Result({ entry, result, xp, heading, choice }: {
  entry: InvestigationCase; result: Resolution; xp: number; heading: RefObject<HTMLHeadingElement | null>; choice?: string;
}) {
  const [notice, setNotice] = useState("");
  const [copyFallback, setCopyFallback] = useState("");
  const [playing, setPlaying] = useState<string | null>(null);
  const [showReport, setShowReport] = useState(false);
  const reduce = useReducedMotion();
  const challenge = () => new URL(`/play/cases/${entry.id}`, window.location.origin).href;
  const score = result.correct ? "Solved" : "Incorrect deduction";
  const verdictXp = result.correct
    ? xp ? `+${xp} XP` : "Replay · no extra XP"
    : xp ? `${xp} XP for the attempt` : "Replay · 0 XP earned";
  const copy = async (text: string, message: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopyFallback("");
      setNotice(message);
    } catch {
      setCopyFallback(text);
      setNotice("Copy the selected text to share.");
    }
  };
  const share = async () => {
    const text = `CASEFILE · ${entry.title}\n${score}${xp ? ` · ${verdictXp}` : ""}\nTry this case: ${challenge()}`;
    if (navigator.share) {
      try { await navigator.share({ text }); setNotice("Result shared."); return; }
      catch (error) { if (error instanceof DOMException && error.name === "AbortError") return; }
    }
    await copy(text, "Spoiler-free result copied.");
  };
  const download = () => {
    const card = document.createElement("canvas");
    card.width = 1200;
    card.height = 630;
    const ink = card.getContext("2d");
    if (!ink) { setNotice("Could not create the result card. Share the result instead."); return; }
    ink.fillStyle = "#171922";
    ink.fillRect(0, 0, 1200, 630);
    ink.strokeStyle = "#ffd0ac";
    ink.lineWidth = 3;
    ink.strokeRect(36, 36, 1128, 558);
    ink.fillStyle = "#ffd0ac";
    ink.font = "bold 36px sans-serif";
    ink.fillText("CASEFILE / FIELD REPORT", 83, 112);
    ink.fillStyle = "#fff8eb";
    ink.font = "bold 66px sans-serif";
    ink.fillText(entry.title, 83, 267, 1030);
    ink.font = "bold 56px sans-serif";
    ink.fillText(`${score}${xp ? ` · ${verdictXp}` : ""}`, 83, 377, 1030);
    ink.font = "30px sans-serif";
    ink.fillText("Real videos. Hidden clues. Infinite mysteries.", 83, 531);
    const link = document.createElement("a");
    link.download = `casefile-${entry.id}.png`;
    link.href = card.toDataURL("image/png");
    link.click();
    setNotice("Result card downloaded.");
  };
  if (!showReport) return <section className="v2-verdict" data-correct={result.correct} aria-labelledby="verdict-title">
    {result.correct && <span className="v2-verdict-echo" aria-hidden="true" />}
    <motion.div className="v2-verdict-inner"
      initial={reduce ? false : result.correct ? { scale: .91, y: 24 } : { opacity: 0, y: 8 }}
      animate={result.correct ? { scale: 1, y: 0 } : { opacity: 1, y: 0 }}
      transition={result.correct ? { type: "spring", stiffness: 150, damping: 15 } : { duration: .22 }}>
      <span aria-hidden>{result.correct ? <Sparkle size={64} weight="duotone" /> : <XCircle size={64} weight="duotone" />}</span>
      <h1 id="verdict-title" ref={heading} tabIndex={-1}>{result.correct ? "Case cracked." : "Cold trail."}</h1>
      <p>{result.correct ? "Your deduction was right." : "Your deduction was incorrect. The report explains why."}</p>
      <span className="v2-verdict-xp">{verdictXp}</span>
      <Press className="v2-button" onClick={() => {
        setShowReport(true);
        window.scrollTo({ top: 0, behavior: "instant" });
        requestAnimationFrame(() => heading.current?.focus());
      }}>Open case report <ArrowRight size={20} /></Press>
    </motion.div>
  </section>;
  return <div className="v2-play-body v2-result">
    <header className="v2-report-heading"><h1 ref={heading} tabIndex={-1}>Case report.</h1><p>{entry.title} · {score}{xp ? ` · ${verdictXp}` : ""}</p></header>
    <section className="v2-section">
      <h2>{result.answer}</h2>
      {choice && !result.correct && <p>You chose <strong>{choice}</strong>. The evidence supports <strong>{result.answer}</strong>.</p>}
      <p>{result.summary}</p>
    </section>
    <section className="v2-section">
      <h2>The evidence, unsealed.</h2>
      <div className="v2-reconstruction">{result.evidence.map((item, index) => <details key={item.orianeId}>
        <summary>Exhibit {String(index + 1).padStart(2, "0")} <span>{readable(item.platform)}</span></summary>
        <div><p>{item.explanation}</p><p>{item.primaryContext}</p>
          {item.playbackUrl && <>
            <button className="v2-text" onClick={() => setPlaying(playing === item.orianeId ? null : item.orianeId)}><Play size={16} />
              {playing === item.orianeId ? "Close player" : "Play video"}</button>
            {playing === item.orianeId && <div className="v2-media"><iframe title={`Exhibit ${index + 1} player`} src={item.playbackUrl} allowFullScreen /></div>}
          </>}
          <dl>
            <div><dt>Creator</dt><dd>@{item.creator}</dd></div>
            <div><dt>Uploaded</dt><dd><time dateTime={item.publishedAt}>{stamp.format(new Date(item.publishedAt))}</time></dd></div>
            <div><dt>Views</dt><dd>{new Intl.NumberFormat("en").format(item.views)}</dd></div>
            <div><dt>Oriane ID</dt><dd>{item.orianeId}</dd></div>
            <div><dt>Source cue</dt><dd>{item.cueSeconds}s</dd></div>
          </dl>
          <div className="v2-source-links"><a href={item.url} target="_blank" rel="noreferrer">Original <ArrowUpRight size={15} /></a>
            {item.playbackUrl && <a href={item.playbackUrl} target="_blank" rel="noreferrer">Player <ArrowUpRight size={15} /></a>}
            {item.thumbnailUrl && <a href={item.thumbnailUrl} target="_blank" rel="noreferrer">Still <ArrowUpRight size={15} /></a>}</div>
        </div>
      </details>)}</div>
      <a className="v2-text" href={result.verificationUrl} target="_blank" rel="noreferrer">Read the background <ArrowUpRight size={15} /></a>
    </section>
    <section className="v2-section"><h2>Pass the case on.</h2><p>The result card and challenge link leave out the answer.</p>
      <div className="v2-share-actions">
        <button className="v2-button" onClick={share}><ShareNetwork size={19} /> Share result</button>
        <button className="v2-button subtle" onClick={download}><DownloadSimple size={19} /> Download card</button>
        <button className="v2-button subtle" onClick={() => copy(challenge(), "Challenge link copied.")}><LinkSimple size={19} /> Copy challenge link</button>
      </div>
      <p role="status">{notice}</p>
      {copyFallback && <label className="v2-field">Share text<input readOnly value={copyFallback} onFocus={(e) => e.currentTarget.select()} /></label>}
      <Link className="v2-text" href="/play">Back to the case desk</Link>
    </section>
  </div>;
}
