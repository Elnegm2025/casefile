"use client";

import { ArrowRight, Check, Lock, SealCheck, Sparkle, X } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import { lessonState, starterChapter } from "@/lib/academy/chapter";
import type { Lesson } from "@/lib/contracts/index";
import { abilities, masteryFrom, rankFrom, skillNames, type AcademyProgress } from "@/lib/mastery/progress";
import { saveActiveLesson, saveDailyTarget } from "@/lib/player/local";
import { Press } from "../v2/press";
import { LessonRunner } from "./lesson-runner";
import { skillIcons } from "./skill-icons";

export function Academy({ progress, nickname }: { progress: AcademyProgress; nickname?: string }) {
  const [selected, setSelected] = useState<Lesson | null>(null);
  const active = starterChapter.lessons.find(({ id }) => id === progress.activeLessonId &&
    lessonState(starterChapter, progress.completed, id) !== "locked");
  const complete = starterChapter.lessons.every(({ id }) => progress.completed.includes(id));
  const heading = useRef<HTMLHeadingElement>(null);
  const open = (id: string | null) => {
    saveActiveLesson(id);
    window.scrollTo({ top: 0, behavior: "instant" });
    if (!id) requestAnimationFrame(() => heading.current?.focus());
  };
  if (active) return <LessonRunner key={active.id} lesson={active} progress={progress} open={open} />;

  return <div className="academy-layout">
    <section className="academy-route" aria-labelledby="academy-heading">
      <div className="academy-cover" style={{ backgroundColor: starterChapter.theme.palette.light, color: starterChapter.theme.palette.dark }}>
        <svg aria-hidden="true" viewBox="0 0 240 170" className="academy-cover-art">
          <path d="M143 16c-39 10-67 62-46 96s76 44 106 21 34-72 8-100-91-15-111 17 0 69 27 79 60-2 69-26-7-58-37-57-45 25-39 44 33 21 44 11 6-28-6-28" />
          <path d="M32 146 203 15M62 164 233 33M56 112l-19 18m156 13 22 12" />
          <circle cx="59" cy="47" r="22" /><path d="M59 37v20m-10-10h20" />
        </svg>
        <span className="academy-kicker">Detective Academy · Chapter 01</span>
        <h1 id="academy-heading" ref={heading} tabIndex={-1}>{starterChapter.title}.</h1>
        <p>{complete ? "Chapter complete." : `${nickname ? `${nickname}, learn` : "Learn"} to build a case from the evidence up.`}</p>
        <span className="academy-count"><Check size={16} aria-hidden /> {progress.completed.length} / {starterChapter.lessons.length} complete</span>
      </div>
      <ol className="academy-path" aria-label="Field training lessons">
        {starterChapter.lessons.map((lesson, index) => {
          const status = lessonState(starterChapter, progress.completed, lesson.id);
          const Icon = skillIcons[lesson.skill];
          return <li key={lesson.id} data-state={status}>
            <Press onClick={() => setSelected(lesson)} aria-current={status === "current" ? "step" : undefined}>
              <span className="academy-token"><Icon weight="duotone" size={27} aria-hidden /></span>
              <span><small>Lesson 0{index + 1}</small><strong>{lesson.title}</strong></span>
              <span className="academy-node-state">
                {status === "locked" ? <Lock aria-hidden /> : status === "completed" ? <Check aria-hidden /> : <ArrowRight aria-hidden />}
                {status === "current" ? "Up next" : status === "locked" ? "Locked" : "Complete"}
              </span>
            </Press>
          </li>;
        })}
      </ol>
    </section>
    <Mastery progress={progress} onReview={open} />
    {selected && <LessonSheet lesson={selected} status={lessonState(starterChapter, progress.completed, selected.id)}
      onClose={() => setSelected(null)} onStart={() => { setSelected(null); open(selected.id); }} />}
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

export function Mastery({ progress, onReview }: { progress: AcademyProgress; onReview: (id: string) => void }) {
  const mastery = masteryFrom(progress, new Date().toISOString().slice(0, 10));
  const total = Object.values(mastery.skills).reduce((sum, item) => sum + item.points, 0);
  const rank = rankFrom(total);
  const goal = mastery.dailyGoal;
  const badges = [
    ...(progress.completed.includes("observation") ? ["First Field Note"] : []),
    ...(progress.completed.includes("lens") ? ["Trail Finder"] : []),
    ...(starterChapter.lessons.every(({ id }) => progress.completed.includes(id)) ? ["Field Training Graduate"] : []),
  ];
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
