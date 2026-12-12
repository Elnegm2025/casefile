"use client";

export default function AppError({ reset }: { reset: () => void }) {
  return <main className="site-width game-shell"><p className="eyebrow">Field interruption</p><h1>Couldn’t open the file.</h1><p className="muted">Try loading the case again.</p><button className="button primary" onClick={reset}>Try again</button></main>;
}
