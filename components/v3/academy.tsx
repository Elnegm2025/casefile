"use client";

import { ArrowRight, Check, Crown, Fire, Lock, SealCheck, Sparkle, X } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import { lessonState, starterChapter } from "@/lib/academy/chapter";
import type { Chapter, Lesson } from "@/lib/contracts/index";
import type { InvestigationCase } from "@/lib/game/investigation";
import { abilities, academyBadges, masteryFrom, rankFrom, skillNames, type AcademyProgress } from "@/lib/mastery/progress";
import { saveActiveLesson, saveDailyTarget } from "@/lib/player/local";
import { Press } from "../v2/press";
import { LessonRunner } from "./lesson-runner";
import { skillIcons } from "./skill-icons";
import { ChapterArt, TrailVignettes } from "./trail-art";

export function Academy({ active, trainingCases, progress, nickname, streak }: {
  active?: Lesson; trainingCases: readonly InvestigationCase[]; progress: AcademyProgress; nickname?: string; streak: number;
}) {
  const [selected, setSelected] = useState<Lesson | null>(null);
  const complete = starterChapter.lessons.every(({ id }) => progress.completed.includes(id));
  const heading = useRef<HTMLHeadingElement>(null);
  const fieldRecord = useRef<HTMLDetailsElement>(null);
  const open = (id: string | null) => {
    saveActiveLesson(id);
    window.scrollTo({ top: 0, behavior: "instant" });
    if (!id) requestAnimationFrame(() => heading.current?.focus());
  };
  if (active) return <LessonRunner key={active.id} lesson={active} progress={progress} open={open}
    entry={trainingCases.find(({ id }) => id === active.challenge.id)} />;

  const mastery = masteryFrom(progress, new Date().toISOString().slice(0, 10));
  const rank = rankFrom(Object.values(mastery.skills).reduce((sum, item) => sum + item.points, 0));
  const goal = mastery.dailyGoal;
  const ring = Math.min(goal.earnedPoints / goal.targetPoints, 1) * 100;
  return <div className="academy-layout">
    <section className="academy-route" aria-labelledby="academy-heading">
      <div className="academy-field-strip" aria-label="Field record summary">
        <button type="button" onClick={() => {
          const details = fieldRecord.current;
          if (details) { details.open = true; details.querySelector("summary")?.focus(); }
        }}><SealCheck weight="duotone" size={22} aria-hidden /><span><small>Rank</small><strong>{rank.name}</strong></span></button>
        <div><svg viewBox="0 0 30 30" aria-hidden="true"><circle cx="15" cy="15" r="11" />
          <circle cx="15" cy="15" r="11" pathLength="100" strokeDasharray={`${ring} 100`} transform="rotate(-90 15 15)" /></svg>
          <span><small>Daily goal</small><strong>{goal.earnedPoints}/{goal.targetPoints} pts</strong></span></div>
        <div><Fire weight="duotone" size={22} aria-hidden /><span><small>Streak</small><strong>{streak} {streak === 1 ? "day" : "days"}</strong></span></div>
      </div>
      <ChapterBanner chapter={starterChapter} heading={heading} nickname={nickname} complete={complete} completed={progress.completed.length} />
      <div className="academy-trail">
        <svg className="academy-trail-line" viewBox="0 0 400 600" preserveAspectRatio="none" aria-hidden="true">
          <path d="M184 60C184 120 120 120 120 180S236 240 236 300 144 360 144 420 224 480 224 540" vectorEffect="non-scaling-stroke" />
        </svg>
        <TrailVignettes />
        <ol className="academy-path" aria-label="Field training lessons">
        {starterChapter.lessons.map((lesson, index) => {
          const status = lessonState(starterChapter, progress.completed, lesson.id);
          const Icon = skillIcons[lesson.skill];
          return <li key={lesson.id} data-state={status}>
            <button type="button" onClick={() => setSelected(lesson)} aria-current={status === "current" ? "step" : undefined}>
              {status === "current" && <span className="academy-start" aria-hidden="true">Start</span>}
              <span className="academy-node"><Icon weight="duotone" size={34} aria-hidden />
                {status !== "current" && <span className="academy-node-mark" aria-hidden="true">
                  {status === "locked" ? <Lock weight="fill" /> : lesson.id === "final" ? <Crown weight="fill" /> : <Check weight="bold" />}
                </span>}
              </span>
              <span className="academy-node-label"><small>Lesson 0{index + 1}</small><strong>{lesson.title}</strong>
                <span className="v2-sr">{status === "current" ? "Up next" : status === "locked" ? "Locked" : "Complete"}</span></span>
            </button>
          </li>;
        })}
        </ol>
      </div>
    </section>
    <details className="academy-field-details" ref={fieldRecord} open={progress.mistakes.length > 0 || undefined}>
      <summary><Sparkle size={19} aria-hidden /> Field record &amp; mistake review</summary>
      <Mastery progress={progress} onReview={open} />
    </details>
    {selected && <LessonSheet lesson={selected} status={lessonState(starterChapter, progress.completed, selected.id)}
      onClose={() => setSelected(null)} onStart={() => { setSelected(null); open(selected.id); }} />}
  </div>;
}

function ChapterBanner({ chapter, heading, nickname, complete, completed }: {
  chapter: Chapter; heading: React.RefObject<HTMLHeadingElement | null>; nickname?: string; complete: boolean; completed: number;
}) {
  const { light, dark } = chapter.theme.palette;
  return <div className="academy-cover" style={{ backgroundColor: light, color: dark }}>
    <ChapterArt chapter={chapter} />
    <span className="academy-kicker">Detective Academy · Chapter 01</span>
    <h1 id="academy-heading" ref={heading} tabIndex={-1}>{chapter.title}.</h1>
    <p>{complete ? "Chapter complete." : `${nickname ? `${nickname}, learn` : "Learn"} to build a case from the evidence up.`}</p>
    <span className="academy-count"><Check size={16} aria-hidden /> {completed} / {chapter.lessons.length} complete</span>
  </div>;
}

function LessonSheet({ lesson, status, onClose, onStart }: {
  lesson: Lesson; status: ReturnType<typeof lessonState>; onClose: () => void; onStart: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => { dialog.current?.showModal(); }, []);
  const Icon = skillIcons[lesson.skill];
  const previous = starterChapter.lessons.find(({ unlocks }) => unlocks.includes(lesson.id));
  return <dialog className="academy-sheet" ref={dialog} aria-labelledby="lesson-sheet-title" onClose={onClose}>
    <form method="dialog"><button className="academy-close v2-text" aria-label="Close lesson"><X size={22} /></button></form>
    <span className="academy-token"><Icon size={29} weight="duotone" aria-hidden /></span>
    <h2 id="lesson-sheet-title">{lesson.title}</h2>
    <p>{lesson.objective}</p>
    <p><strong>Reward:</strong> {lesson.reward.points} {skillNames[lesson.reward.skill]} points</p>
    {status === "locked" ? <p><Lock size={15} aria-hidden /> Complete {previous?.title ?? "the previous lesson"} to unlock.</p>
      : <Press className="v2-button" onClick={onStart}>{status === "completed" ? "Practice again" : "Start lesson"} <ArrowRight size={19} /></Press>}
  </dialog>;
}

function Mastery({ progress, onReview }: { progress: AcademyProgress; onReview: (id: string) => void }) {
  const mastery = masteryFrom(progress, new Date().toISOString().slice(0, 10));
  const total = Object.values(mastery.skills).reduce((sum, item) => sum + item.points, 0);
  const rank = rankFrom(total);
  const goal = mastery.dailyGoal;
  const badges = academyBadges(progress.completed);
  return <aside className="academy-log" aria-label="Mastery and practice">
    <section className="academy-panel">
      <span className="academy-kicker"><Sparkle size={17} aria-hidden /> Your field record</span>
      <h2>{rank.name}</h2>
      {rank.next !== null ? <><progress aria-label="Progress to next rank" max={rank.next - rank.floor} value={total - rank.floor} />
        <p>{rank.next - total} points to {rankFrom(rank.next).name}</p></> : <p>Highest Field Training rank earned.</p>}
      <ul className="academy-skills">
        {Object.entries(mastery.skills).map(([key, skill]) => {
          const name = key as keyof typeof mastery.skills;
          const Icon = skillIcons[name];
          return <li key={name}><Icon weight="duotone" size={22} aria-hidden /><span><strong>{skillNames[name]}</strong>
            <small>{skill.level ? abilities[name] : "Ability unlocks at Level 1"}</small></span><span>Lv. {skill.level} · {skill.points} pts</span></li>;
        })}
      </ul>
    </section>
    <section className="academy-panel">
      <h2>Daily goal</h2>
      <progress aria-label="Daily goal progress" max={goal.targetPoints} value={Math.min(goal.earnedPoints, goal.targetPoints)} />
      <p>{goal.earnedPoints} / {goal.targetPoints} points{goal.earnedPoints >= goal.targetPoints ? " · Goal met" : ""}</p>
      <label>Set daily target <select value={goal.targetPoints} onChange={(event) => saveDailyTarget(Number(event.target.value))}>
        <option value={20}>20 points</option><option value={40}>40 points</option><option value={60}>60 points</option>
      </select></label>
    </section>
    <section className="academy-panel"><h2>Badge collection</h2>
      {badges.length ? <ul className="academy-badges">{badges.map((badge) => <li key={badge}><SealCheck aria-hidden />{badge}</li>)}</ul> :
        <p>Your first badge awaits in Observation.</p>}
    </section>
    <section className="academy-panel"><h2>Review mistakes</h2>
      {progress.mistakes.length ? <ul className="academy-review">{progress.mistakes.map(({ lessonId, feedback }) =>
        <li key={lessonId}><strong>{starterChapter.lessons.find(({ id }) => id === lessonId)?.title}</strong>
          <p>{feedback}</p><Press className="v2-button subtle" onClick={() => onReview(lessonId)}>Retry lesson <ArrowRight size={16} /></Press></li>)}</ul>
        : <p>Lessons to revisit will appear here after an unsuccessful attempt.</p>}
    </section>
  </aside>;
}
