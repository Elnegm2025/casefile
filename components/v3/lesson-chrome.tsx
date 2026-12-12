"use client";

import { ArrowRight, Check, Crown, Sparkle, X } from "@phosphor-icons/react";
import { animate, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Skill } from "@/lib/contracts/index";
import { skillNames } from "@/lib/mastery/progress";
import { Press } from "../v2/press";
import { skillIcons } from "./skill-icons";

export function LessonHeader({ value, steps, onClose }: { value: number; steps: number; onClose: () => void }) {
  return <header className="academy-lesson-header">
    <button type="button" className="academy-exit" onClick={onClose} aria-label="Close lesson · Academy path"><X size={25} aria-hidden /></button>
    <progress aria-label="Lesson progress" max={steps} value={value} />
    <span aria-hidden="true">{value}/{steps}</span>
  </header>;
}

export function LessonActions({ tone, title, detail, children }: {
  tone?: "correct" | "incorrect"; title?: string; detail?: string; children: ReactNode;
}) {
  return <footer className="academy-action-bar" data-tone={tone}>
    <div className="academy-action-inner">
      {title && <div className="academy-action-copy" role="status">
        {tone === "correct" ? <Check size={23} weight="bold" aria-hidden /> : tone === "incorrect" ? <X size={23} weight="bold" aria-hidden /> : null}
        <div><strong>{title}</strong>{detail && <p>{detail}</p>}</div>
      </div>}
      {children}
    </div>
  </footer>;
}

export type RewardStatistics = { accuracy: string; evidenceUsed: number };

export function LessonCelebration({ skill, oldPoints, newPoints, xp, badges, stats, replay, hasNext, onNext, onClose }: {
  skill: Skill; oldPoints: number; newPoints: number; xp: number; badges: readonly string[]; stats: RewardStatistics;
  replay: boolean; hasNext: boolean; onNext: () => void; onClose: () => void;
}) {
  const reduce = useReducedMotion();
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const [count, setCount] = useState(0);
  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    heading.current?.focus();
    return () => element?.close();
  }, []);
  useEffect(() => {
    if (reduce || xp === 0) return;
    const counter = animate(0, xp, { duration: .78, ease: "easeOut", onUpdate: (value) => setCount(Math.round(value)) });
    return () => counter.stop();
  }, [reduce, xp]);
  const Icon = skillIcons[skill];
  const max = Math.max(20, Math.ceil(newPoints / 20) * 20);
  return <dialog ref={dialog} className="academy-celebration" aria-labelledby="academy-celebration-title"
    onCancel={(event) => { event.preventDefault(); onClose(); }}>
    <div className="academy-celebration-inner">
      <motion.div className="academy-reward-medal" initial={reduce ? false : { scale: .76, rotate: -10 }}
        animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 190, damping: 16 }} aria-hidden="true">
        <Sparkle className="academy-medal-spark" size={29} weight="fill" /><Icon size={60} weight="duotone" />
      </motion.div>
      <span className="academy-kicker">Detective Academy · Field Training</span>
      <h2 id="academy-celebration-title" ref={heading} tabIndex={-1}>{replay ? "Practice complete." : "Lesson complete."}</h2>
      <p className="academy-reward-xp"><span aria-hidden="true">+{reduce ? xp : count} XP</span>
        <span className="v2-sr">{xp} Academy experience points earned</span></p>
      <div className="academy-reward-meter">
        <div><strong>{skillNames[skill]} mastery</strong><span>{oldPoints} → {newPoints} pts</span></div>
        <div className="academy-meter-track" role="progressbar" aria-label={`${skillNames[skill]} mastery`} aria-valuemin={0} aria-valuemax={max} aria-valuenow={newPoints}>
          <motion.span initial={reduce ? false : { scaleX: oldPoints / max }} animate={{ scaleX: newPoints / max }}
            transition={{ duration: reduce ? 0 : .78, ease: "easeOut" }} />
        </div>
      </div>
      <dl className="academy-reward-stats">
        <div><dt>Accuracy</dt><dd>{stats.accuracy}</dd></div>
        <div><dt>Evidence used</dt><dd>{stats.evidenceUsed}</dd></div>
        <div><dt>Skill</dt><dd>{skillNames[skill]}</dd></div>
      </dl>
      {badges.length > 0 && <div className="academy-reward-badge"><Crown size={30} weight="duotone" aria-hidden /><div>
        <span className="academy-kicker">{badges.length === 1 ? "Badge unlocked" : "Badges unlocked"}</span>
        <strong>{badges.join(" · ")}</strong>
      </div></div>}
    </div>
    <LessonActions><Press className="v2-button" onClick={onNext}>{hasNext ? "Next mission" : "Back to Academy"} <ArrowRight size={20} aria-hidden /></Press></LessonActions>
  </dialog>;
}
