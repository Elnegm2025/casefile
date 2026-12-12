"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, Check } from "@phosphor-icons/react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useRef, useState } from "react";
import { difficulties, interests, mechanics, type PlayerProfile } from "@/lib/contracts/index";
import type { CaseSummary } from "@/lib/game/investigation";
import { recommend } from "@/lib/recommend/rank";
import { Mark, names, Poster, readable } from "./pieces";

const avatars = [
  { emoji: "🦊", background: "#ff9d7a", label: "Fox" }, { emoji: "🐈‍⬛", background: "#b6ccff", label: "Black cat" },
  { emoji: "🐸", background: "#c8ec91", label: "Frog" }, { emoji: "🦉", background: "#ffda79", label: "Owl" },
  { emoji: "🐙", background: "#f7a9bd", label: "Octopus" }, { emoji: "🦝", background: "#abded9", label: "Raccoon" },
];
const interestEmoji = ["💬", "🧳", "🍜", "🎧", "⚽", "🧵", "📱", "🐾", "🎬", "🏺"];
const titles = ["The world leaves clues.", "Pick your alias.", "What gets you curious?", "How deep do you go?", "Choose your puzzles.", "Your first assignment."];
const steps = ["Welcome", "Identity", "Interests", "Difficulty", "Mechanics", "Assignment"];
const difficultyCopy = ["A clever clue and a quick win.", "More to notice. More to connect.", "The deep cuts. Bring your sharpest eye."];

function toggle<T>(entries: readonly T[], entry: T) {
  return entries.includes(entry) ? entries.filter((item) => item !== entry) : [...entries, entry];
}

export function Onboarding({ cases, initial, onSave, onSkip }: {
  cases: readonly CaseSummary[]; initial: PlayerProfile | null;
  onSave: (profile: PlayerProfile) => void; onSkip: () => void;
}) {
  const [step, setStep] = useState(initial ? 1 : 0);
  const [profile, setProfile] = useState<PlayerProfile>(initial ?? {
    nickname: "", avatar: avatars[0], interests: [], difficulty: "detective", preferredMechanics: [],
  });
  const heading = useRef<HTMLHeadingElement>(null);
  const reduce = useReducedMotion();
  const first = recommend(cases, profile)[0];
  const next = (value: number) => {
    setStep(value);
    requestAnimationFrame(() => heading.current?.focus());
  };
  const finish = () => onSave({ ...profile, nickname: profile.nickname.trim() });
  return <main className="v2 v2-onboarding">
    <header className="v2-top"><Mark /><button className="v2-text" type="button" onClick={onSkip}>{initial ? "Cancel" : "Play as guest"}</button></header>
    <div className="v2-onboard-grid">
      <div className="v2-onboard-art">
        <Poster entry={step === 5 ? first : undefined} landing={step !== 5} />
        <span className="v2-art-ticket"><span>CASEFILE VIDEO CLUB</span><span>NO. {String(step + 1).padStart(2, "0")}</span></span>
      </div>
      <section className="v2-onboard-form">
        <div className="v2-steps" aria-label={`Step ${step + 1} of 6: ${steps[step]}`}>
          {steps.map((label, index) => <span aria-hidden key={label} data-done={index <= step} />)}
        </div>
        <h1 ref={heading} tabIndex={-1}>{titles[step]}</h1>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={step} initial={reduce ? false : { opacity: 0, y: 9 }} animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", duration: .3, bounce: .15 }} className="v2-step-body">
            {step === 0 && <p className="v2-intro">Real videos. Hidden clues. Infinite mysteries. Build your detective profile and get a case worth getting lost in.</p>}
            {step === 1 && <>
              <label className="v2-field">Detective nickname<input maxLength={22} value={profile.nickname} placeholder="e.g. Night Owl" onChange={(e) => setProfile({ ...profile, nickname: e.target.value })} /></label>
              <p>Choose an avatar</p>
              <div className="v2-avatars">{avatars.map(({ label, emoji, background }) => <button key={label} type="button"
                aria-label={label} aria-pressed={profile.avatar.emoji === emoji} style={{ background }} onClick={() => setProfile({ ...profile, avatar: { emoji, background } })}>{emoji}</button>)}</div>
            </>}
            {step === 2 && <><p>Pick as many as you like. We’ll look for cases about them.</p><div className="v2-chips">
              {interests.map((interest, index) => <button key={interest} type="button" aria-pressed={profile.interests.includes(interest)}
                onClick={() => setProfile({ ...profile, interests: toggle(profile.interests, interest) })}><span aria-hidden>{interestEmoji[index]}</span>{readable(interest)}</button>)}
            </div></>}
            {step === 3 && <div className="v2-options">{difficulties.map((difficulty, index) => <button key={difficulty} type="button" aria-pressed={profile.difficulty === difficulty}
              onClick={() => setProfile({ ...profile, difficulty })}><span><strong>{readable(difficulty)}</strong><small>{difficultyCopy[index]}</small></span>{profile.difficulty === difficulty && <Check size={20} />}</button>)}</div>}
            {step === 4 && <><p>Choose your favorites or leave the door open to all five.</p><div className="v2-chips">
              {mechanics.map((mechanic) => <button key={mechanic} type="button" aria-pressed={profile.preferredMechanics.includes(mechanic)}
                onClick={() => setProfile({ ...profile, preferredMechanics: toggle(profile.preferredMechanics, mechanic) })}>{names[mechanic]}</button>)}
            </div></>}
            {step === 5 && <div className="v2-assignment">
              <span className="v2-avatar" style={{ background: profile.avatar.background }} aria-hidden>{profile.avatar.emoji}</span>
              <p><strong>{profile.nickname}</strong><br />{readable(profile.difficulty)} profile ready.</p>
              {first && <Link className="v2-continue" href={`/play/cases/${first.id}`} onClick={finish}><span><small>Matched to your profile</small><strong>{first.title}</strong></span><ArrowRight size={22} /></Link>}
            </div>}
          </motion.div>
        </AnimatePresence>
        <div className="v2-onboard-actions">
          {step > 0 && <button className="v2-button subtle" type="button" aria-label="Previous step" onClick={() => next(step - 1)}><ArrowLeft size={21} /></button>}
          <button className="v2-button" type="button" disabled={step === 1 && !profile.nickname.trim()}
            onClick={() => step === 5 ? finish() : next(step + 1)}>{step === 0 ? "Build my profile" : step === 5 ? "Go to my case desk" : "Continue"} <ArrowRight size={21} /></button>
        </div>
      </section>
    </div>
  </main>;
}
