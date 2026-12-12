import Link from "next/link";

export default function NotFound() {
  return <main className="site-width game-shell"><p className="eyebrow">Case not found</p><h1>This file isn’t in the archive.</h1><Link className="button primary" href="/">Back to case desk</Link></main>;
}
