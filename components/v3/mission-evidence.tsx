"use client";

import Image from "next/image";
import { ArrowUpRight, Eye, PushPin, X } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import type { LensEvidenceCard } from "@/lib/contracts/index";
import { Press } from "../v2/press";

const embedHosts = ["www.youtube-nocookie.com", "www.youtube.com", "www.tiktok.com", "www.instagram.com"];
const formatDate = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" });
const formatViews = new Intl.NumberFormat("en");
const viewsLabel = (views: number | null) => views === null ? "views unknown" : `${formatViews.format(views)} views`;

function httpsUrl(value: string | null, hosts?: readonly string[]) {
  if (!value) return;
  try {
    const url = new URL(value);
    if (url.protocol === "https:" && (!hosts || hosts.includes(url.hostname))) return url.href;
  } catch {}
}

function Still({ url, alt }: { url: string | null; alt: string }) {
  const [failed, setFailed] = useState(false);
  const src = httpsUrl(url);
  return src && !failed ? <Image className="academy-evidence-still" src={src} alt={alt} width={512} height={288}
    unoptimized onError={() => setFailed(true)} /> : <div className="academy-evidence-still academy-still-empty">No still available</div>;
}

export function EvidenceCard({ item, heading, pinned, rejected, inspect, pin, reject }: {
  item: LensEvidenceCard; heading?: string; pinned: boolean; rejected?: boolean;
  inspect: () => void; pin: () => void; reject?: () => void;
}) {
  const title = item.title || `Video by @${item.creator}`;
  return <article className="academy-evidence" data-rejected={!!rejected}>
    <Still url={item.thumbnailUrl} alt="" />
    <div>
      {heading && <span className="academy-kicker">{heading}</span>}
      <h3>{title}</h3><p>{item.platform} · @{item.creator} · {viewsLabel(item.views)}</p>
      <div className="academy-evidence-actions">
        <Press className="v2-button subtle" onClick={inspect} aria-label={`Inspect ${title}`}><Eye size={16} aria-hidden /> Inspect</Press>
        <Press className="v2-button subtle" onClick={pin} aria-pressed={pinned} aria-label={`Pin ${title}`}><PushPin size={16} aria-hidden /> {pinned ? "Pinned" : "Pin"}</Press>
        {reject && <Press className="v2-button subtle" onClick={reject} aria-pressed={!!rejected} aria-label={`Reject ${title}`}><X size={16} aria-hidden /> {rejected ? "Rejected" : "Reject"}</Press>}
      </div>
    </div>
  </article>;
}

export function EvidenceInspector({ item, close }: { item: LensEvidenceCard; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [playing, setPlaying] = useState(false);
  useEffect(() => { dialog.current?.showModal(); }, []);
  const original = httpsUrl(item.url);
  const player = httpsUrl(item.playbackUrl, embedHosts);
  const date = new Date(item.publishedAt);
  return <dialog ref={dialog} className="academy-sheet academy-inspector" aria-labelledby="inspector-title" onClose={close}>
    <form method="dialog"><button className="academy-close v2-text" aria-label="Close evidence"><X size={22} /></button></form>
    <span className="academy-kicker">Evidence inspection</span>
    <h2 id="inspector-title">{item.title || "Video evidence"}</h2>
    <p>@{item.creator} · {item.platform} · {viewsLabel(item.views)}
      {Number.isFinite(date.getTime()) && <> · <time dateTime={item.publishedAt}>{formatDate.format(date)}</time></>}</p>
    {playing && player ? <iframe className="academy-evidence-still" title="Source video" src={player} allowFullScreen referrerPolicy="strict-origin-when-cross-origin" /> :
      <Still url={item.thumbnailUrl} alt="Source video still" />}
    <div className="academy-evidence-actions">
      {player && <Press className="v2-button subtle" onClick={() => setPlaying(!playing)}>{playing ? "Back to still" : "Play video"}</Press>}
      {original && <a className="v2-button subtle" href={original} target="_blank" rel="noreferrer">Original source <ArrowUpRight size={16} /></a>}
    </div>
    {item.caption && <details><summary>Creator caption</summary><p>{item.caption}</p></details>}
    {item.transcript.length > 0 && <details><summary>Transcript excerpts</summary><ul>
      {item.transcript.map(({ text, timestampSeconds }, index) => <li key={index}>{timestampSeconds !== null && <strong>{timestampSeconds}s · </strong>}{text}</li>)}
    </ul></details>}
    {item.ocr.length > 0 && <details><summary>On-screen text</summary><ul>
      {item.ocr.map(({ text, timestampSeconds }, index) => <li key={index}>{timestampSeconds !== null && <strong>{timestampSeconds}s · </strong>}{text}</li>)}
    </ul></details>}
    {item.frames.length > 0 && <details><summary>Timestamped frames</summary><ul className="academy-frames">
      {item.frames.map((frame, index) => <li key={index}><Still url={frame.url} alt={`Frame at ${frame.timestampSeconds} seconds`} />
        <p><strong>{frame.timestampSeconds}s</strong>{frame.ocr.length > 0 && ` · ${frame.ocr.join(" · ")}`}</p></li>)}
    </ul></details>}
    {!item.caption && !item.transcript.length && !item.ocr.length && !item.frames.length && <p>No text or frame excerpts were returned for this source.</p>}
  </dialog>;
}
