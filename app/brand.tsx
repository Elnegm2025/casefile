import Link from "next/link";
import { Crosshair, Fingerprint } from "@phosphor-icons/react/ssr";

export function Header() {
  return <header className="site-header">
    <div className="site-width bar">
      <Link className="wordmark" href="/classic" aria-label="Classic CASEFILE home"><Fingerprint size={25} weight="bold" /> CASEFILE<span>.</span></Link>
      <Link className="nav-link" href="/archive">Case archive <span aria-hidden="true">↗</span></Link>
    </div>
  </header>;
}

export function Footer() {
  return <footer className="site-width site-footer"><span><Crosshair size={16} /> CASEFILE / FIELD OPERATIONS</span><span>Evidence powered by <a href="https://www.oriane.xyz/">Oriane</a></span></footer>;
}

export const dateLabel = (value: string) => new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }).format(new Date(value));
