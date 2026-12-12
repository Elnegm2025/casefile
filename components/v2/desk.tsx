"use client";

import Link from "next/link";
import { ArrowRight, Compass, FolderOpen, Plus, UserCircle } from "@phosphor-icons/react";
import { useState } from "react";
import { mechanics, type Mechanic } from "@/lib/contracts/index";
import type { CaseSummary } from "@/lib/game/investigation";
import { saveProfile, usePlayer, usePlayerReady } from "@/lib/player/local";
import { progressFrom } from "@/lib/player/progress";
import { recommend } from "@/lib/recommend/rank";
import { Onboarding } from "./onboarding";
import { CaseCard, Mark, names, Poster, readable } from "./pieces";
import { caseLight } from "./art";

const tabs = [
  { label: "Play", Icon: FolderOpen },
  { label: "Explore", Icon: Compass },
  { label: "Profile", Icon: UserCircle },
] as const;

export function Desk({ cases }: { cases: readonly CaseSummary[] }) {
  const player = usePlayer();
  const ready = usePlayerReady();
  const [editing, setEditing] = useState(false);
  const [tab, setTab] = useState<(typeof tabs)[number]["label"]>("Play");
  const [filter, setFilter] = useState<Mechanic | null>(null);
  const [newCases, setNewCases] = useState(false);
  if (!ready) return <main className="v2 v2-loading"><Mark /><p role="status">Opening the case desk…</p></main>;
  if (!player.started || editing) return <Onboarding cases={cases} initial={player.profile}
    onSave={(profile) => { saveProfile(profile); setEditing(false); setTab("Play"); }}
    onSkip={() => { if (!editing) saveProfile(null); setEditing(false); }} />;

  const profile = player.profile;
  const progress = progressFrom(player.attempts);
  const completed = progress.completedCases.map(({ caseId }) => caseId);
  const suggested = recommend(cases, profile, completed).slice(0, 3);
  const active = cases.find((entry) => entry.id === player.activeId);
  const daily = cases[0];
  const rank = progress.level >= 4 ? "Lead investigator" : progress.level >= 2 ? "Field detective" : "Rookie detective";
  const changeTab = (next: typeof tab) => {
    setTab(next);
    window.scrollTo({ top: 0, behavior: "instant" });
  };
  return <main className="v2 v2-desk">
    <header className="v2-top"><Mark /><button type="button" className="v2-avatar" aria-label="Open profile" onClick={() => changeTab("Profile")}
      style={{ background: profile?.avatar.background ?? "#c6dbff" }}>{profile?.avatar.emoji ?? <UserCircle size={24} />}</button></header>
    <div className="v2-desk-content">
      {tab === "Play" && <>
        <div className="v2-desk-title"><h1>{profile ? `Hey, ${profile.nickname}.` : "Your case desk."}</h1><p>{rank} · Level {progress.level} · {progress.xp} XP</p></div>
        {active && <Link className="v2-continue" href={`/play/cases/${active.id}`}><span><small>Continue investigation</small><strong>{active.title}</strong></span><ArrowRight size={22} /></Link>}
        {daily ? <section className="v2-daily" style={caseLight(daily)} aria-label="Daily challenge">
          <div><p>Daily challenge</p><h2>{daily.title}</h2><p>{names[daily.mechanic]} · {readable(daily.difficulty)}</p>
            <Link className="v2-button" href={`/play/cases/${daily.id}`}>Open case <ArrowRight size={20} /></Link></div>
          <Poster entry={daily} />
        </section> : <p>No verified cases are available yet.</p>}
        {suggested.length > 0 && <section className="v2-section"><h2>{profile ? "Picked for you" : "Start investigating"}</h2>
          <p>{profile ? "Matched to your interests, puzzle picks and difficulty." : "Three cases from the verified library."}</p>
          <div className="v2-rail v2-picks">{suggested.map((entry) => <CaseCard key={entry.id} entry={entry} />)}</div></section>}
      </>}
      {tab === "Explore" && <>
        <div className="v2-desk-title"><h1>Explore cases.</h1><p>True stories, different ways to crack them.</p></div>
        <div className="v2-chips"><button aria-pressed={filter === null} onClick={() => setFilter(null)}>All</button>
          {mechanics.map((key) => <button key={key} aria-pressed={filter === key} onClick={() => setFilter(key)}>{names[key]}</button>)}</div>
        <section className="v2-section"><h2>{filter ? names[filter] : "Recently published"}</h2>
          <div className="v2-rail">{cases.filter((entry) => !filter || entry.mechanic === filter).map((entry) => <CaseCard key={entry.id} entry={entry} />)}</div>
          {!cases.some((entry) => !filter || entry.mechanic === filter) && <p>No verified cases for this mechanic yet. Choose another filter to keep playing.</p>}
        </section>
        <details className="v2-inventory" open={newCases} onToggle={(e) => setNewCases(e.currentTarget.open)}>
          <summary><Plus size={20} /> About the case library</summary>
          <p>{cases.length} verified cases. New files appear here after they’re reviewed and published.</p>
          <button className="v2-text" onClick={() => { setFilter(null); setNewCases(false); }}>Show the whole library</button>
        </details>
        <Link className="v2-text" href="/classic">Open classic CASEFILE ↗</Link>
      </>}
      {tab === "Profile" && <>
        <div className="v2-desk-title"><span className="v2-avatar large" style={{ background: profile?.avatar.background ?? "#c6dbff" }}>{profile?.avatar.emoji ?? <UserCircle size={35} />}</span>
          <h1>{profile?.nickname ?? "Guest detective"}</h1><p>{rank} · Level {progress.level}</p>
          <button className="v2-button subtle" onClick={() => setEditing(true)}>{profile ? "Edit profile" : "Build a profile"}</button></div>
        <dl className="v2-stats">
          <div><dt>XP</dt><dd>{progress.xp}</dd></div><div><dt>Completed</dt><dd>{completed.length}</dd></div>
          <div><dt>Correct</dt><dd>{Math.round(progress.correctRate * 100)}%</dd></div><div><dt>Streak</dt><dd>{progress.streak}d</dd></div>
        </dl>
        <section className="v2-section"><h2>Achievements</h2><p>{progress.achievements.join(" · ") || "Complete your first case to earn a badge."}</p></section>
        {profile && <section className="v2-section"><h2>Your preferences</h2><p>{readable(profile.difficulty)} · {profile.interests.map(readable).join(", ") || "All interests"}</p>
          <p>{profile.preferredMechanics.map((mechanic) => names[mechanic]).join(" · ") || "All mechanics"}</p></section>}
        <section className="v2-section"><h2>Completed investigations</h2>
          {completed.length ? <ul className="v2-history">{progress.completedCases.map((result) => <li key={result.caseId}>
            <Link href={`/play/cases/${result.caseId}`}>{cases.find((entry) => entry.id === result.caseId)?.title ?? result.caseId}</Link>
            <span>{result.correct ? "Solved" : "Incorrect deduction"}</span>
          </li>)}</ul> : <p>Your case history will appear here after you lock in an answer.</p>}
        </section>
      </>}
    </div>
    <nav className="v2-nav" aria-label="Casefile navigation">{tabs.map(({ label, Icon }) => <button key={label} type="button" aria-current={tab === label ? "page" : undefined}
      onClick={() => changeTab(label)}><Icon size={22} weight={tab === label ? "fill" : "regular"} />{label}</button>)}</nav>
  </main>;
}
