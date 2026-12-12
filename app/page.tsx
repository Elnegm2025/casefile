import Link from "next/link";
import { ArrowDown, ArrowRight, CalendarBlank, FilmSlate, Fingerprint, GlobeHemisphereWest, Lightbulb } from "@phosphor-icons/react/ssr";
import records from "@/data/cases/index.json";
import { modes, type Case } from "@/lib/contracts";
import { dateLabel } from "./brand";
import { Radar } from "./radar";

const cases = (records as Case[]).slice().reverse();

export default function Home() {
  const [latest, ...rest] = cases;
  return <main className="site-width">
    <section aria-labelledby="home-title" className="hero">
      <div className="hero-content">
        <p className="eyebrow hero-badge"><span className="status-dot" /> THE DAILY VIDEO DETECTIVE GAME</p>
        <h1 id="home-title">The world<br />leaves <em>clues.</em></h1>
        <p className="hero-copy">Real videos. Hidden clues. Infinite mysteries.</p>
        <p className="muted">Three pieces of real social footage. One place they all point to. Can you work out where?</p>
        <div className="actions">
          {latest ? <Link className="button primary" href={`/case/${latest.id}`}>Open the daily case <ArrowRight size={20} /></Link> : <span className="availability">No verified cases available yet.</span>}
          <a className="button ghost" href="#how">How to play <ArrowDown size={17} /></a>
        </div>
      </div>
      <div className="featured">
        <Radar />
        {latest && <div className="featured-caption">
          <div><p className="eyebrow">{modes[latest.mode]} · {dateLabel(latest.releaseDate)}</p><h2>{latest.title}</h2></div>
          <Link href={`/case/${latest.id}`} className="poster-link" aria-label={`View briefing for ${latest.title}`}><ArrowRight size={22} /></Link>
        </div>}
      </div>
    </section>
    <section id="how" className="section">
      <p className="eyebrow">01 / FIELD MANUAL</p><h2>Follow the evidence.</h2>
      <div className="steps">
        <article><FilmSlate size={27} /><h3>Inspect three clips</h3><p>Look for architecture, scenery, or small details in real footage from Oriane.</p></article>
        <article><Lightbulb size={27} /><h3>Connect the dots</h3><p>Follow your instincts or reveal a hint at the cost of a few points.</p></article>
        <article><Fingerprint size={27} /><h3>Close the case</h3><p>Commit to a location and see how the evidence fits. Share your score, not the answer.</p></article>
      </div>
    </section>
    <section id="archive" className="section archive">
      <p className="eyebrow">02 / PAST ASSIGNMENTS</p><h2>Case archive.</h2>
      {rest.length ? <ul>{rest.map((entry) => <li key={entry.id}><Link href={`/case/${entry.id}`}><span className="archive-icon"><GlobeHemisphereWest size={27} weight="bold" /></span><span>{entry.title}</span><span className="archive-date"><CalendarBlank size={16} /> {dateLabel(entry.releaseDate)}</span><ArrowRight size={20} /></Link></li>)}</ul>
        : <p className="muted">{latest ? "No earlier cases in the archive yet." : "The archive is empty. Only verified Oriane footage makes the cut."}</p>}
    </section>
  </main>;
}
