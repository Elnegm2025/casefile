import Link from "next/link";
import { ArrowLeft, ArrowRight } from "@phosphor-icons/react/ssr";
import { modes } from "@/lib/contracts";
import { dateLabel } from "../brand";
import { CaseCover } from "../case-cover";
import { catalog } from "../catalog";

export default function Archive() {
  return <main className="site-width archive section">
    <Link href="/classic" className="back-link"><ArrowLeft size={16} /> Back to case desk</Link>
    <h1>Case archive</h1>
    <p className="muted">Every verified case, newest first.</p>
    {catalog.length > 0 ? <ul className="mode-list">{catalog.map((entry) => <li key={entry.id}>
      <Link className="case-row" href={`/case/${entry.id}`}>
        <CaseCover entry={entry} className="row-cover" />
        <span><strong>{entry.title}</strong><small>{modes[entry.mode]} · {dateLabel(entry.releaseDate)}</small></span>
        <ArrowRight size={19} />
      </Link>
    </li>)}</ul> : <p className="availability">The archive is empty. Only verified Oriane footage makes the cut.</p>}
  </main>;
}
