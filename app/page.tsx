import Link from "next/link";
import { ArrowDown, ArrowRight, FilmSlate, Fingerprint, Lightbulb } from "@phosphor-icons/react/ssr";
import { modes } from "@/lib/contracts";
import { dateLabel } from "./brand";
import { CasePhoto, PhotoTheme } from "./case-photo";
import { catalog, modeCards } from "./catalog";

export default function Home() {
  const latest = catalog[0];
  return <main className="site-width home">
    <PhotoTheme entry={latest} />
    <section aria-labelledby="home-title" className="hero">
      <p className="eyebrow hero-badge"><span className="status-dot" /> The daily video detective game</p>
      <h1 id="home-title">The world leaves clues.</h1>
      <p className="hero-copy">Real videos. Hidden clues. Infinite mysteries.</p>
      {latest ? <div className="featured">
        <CasePhoto entry={latest} className="hero-poster" priority />
        <p className="eyebrow">{modes[latest.mode]} · {dateLabel(latest.releaseDate)}</p>
        <h2>{latest.title}</h2>
        <div className="actions">
          <Link className="button primary" href={`/case/${latest.id}`}>Open the daily case <ArrowRight size={18} /></Link>
          <a className="button outline" href="#modes">Choose a mode <ArrowDown size={16} /></a>
        </div>
      </div> : <p className="availability">No verified cases available yet.</p>}
    </section>
    <section id="modes" className="section">
      <p className="eyebrow">Case desk</p><h2>Choose a mode</h2>
      <ul className="mode-list">{modeCards.map(({ mode, detail, entry, icon: Icon }) => <li key={mode}>
        {entry ? <Link className="case-row" href={`/case/${entry.id}`}>
          <span className="row-icon"><Icon size={24} /></span>
          <span><strong>{modes[mode]}</strong><small>{detail}</small></span>
          <span className="button outline"><ArrowRight size={17} /></span>
        </Link> : <div className="case-row">
          <span className="row-icon"><Icon size={24} /></span>
          <span><strong>{modes[mode]}</strong><small>{detail}</small></span>
          <span className="muted">No cases yet</span>
        </div>}
      </li>)}</ul>
      <Link className="accent-link" href="/archive">Browse all cases <ArrowRight size={16} /></Link>
    </section>
    <section id="how" className="section">
      <p className="eyebrow">Field manual</p><h2>Follow the evidence.</h2>
      <div className="steps">
        <article><FilmSlate size={25} /><div><h3>Inspect three clips</h3><p>Look for telling details in real footage from Oriane.</p></div></article>
        <article><Lightbulb size={25} /><div><h3>Connect the dots</h3><p>Follow your instincts or reveal a hint at the cost of a few points.</p></div></article>
        <article><Fingerprint size={25} /><div><h3>Close the case</h3><p>Submit your deduction and share your score, not the answer.</p></div></article>
      </div>
    </section>
  </main>;
}
