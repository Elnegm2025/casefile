"use client";

import { ArrowLeft, ArrowRight, Check, Sparkle } from "@phosphor-icons/react";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { starterChapter, starterExercises } from "@/lib/academy/chapter";
import type { Lesson } from "@/lib/contracts/index";
import { skillNames, type AcademyProgress } from "@/lib/mastery/progress";
import { recordLessonAttempt } from "@/lib/player/local";
import { Press } from "../v2/press";
import { MissionLesson } from "./mission";

export function LessonRunner({ lesson, progress, open }: {
  lesson: Lesson; progress: AcademyProgress; open: (id: string | null) => void;
}) {
  const exercise = lesson.challenge.kind === "exercise" ? starterExercises[lesson.challenge.id] : undefined;
  const [choice, setChoice] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<"correct" | "incorrect" | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => { title.current?.focus(); }, []);
  const reduce = useReducedMotion();
  const next = lesson.unlocks[0];
  const replay = progress.completed.includes(lesson.id) && feedback !== "correct";
  const [startingAttempt] = useState(progress.attempts[lesson.id] ?? 0);
  const awards = Object.values(progress.awards).filter((record) =>
    record?.lessonId === lesson.id && record.attempt > startingAttempt).flatMap((record) => record?.awards ?? []);
  const checkAnswer = () => {
    if (!exercise || choice === null || feedback) return;
    const correct = exercise.correct === choice;
    recordLessonAttempt(lesson.id, correct, exercise.explanation, "exercise", new Date().toISOString());
    setFeedback(correct ? "correct" : "incorrect");
    requestAnimationFrame(() => heading.current?.focus());
  };
  return <section className="academy-lesson">
    <button type="button" className="v2-text academy-back" onClick={() => open(null)}><ArrowLeft size={18} aria-hidden /> Academy path</button>
    <div className="academy-run-heading">
      <span className="academy-kicker">Lesson {starterChapter.lessons.indexOf(lesson) + 1} / {starterChapter.lessons.length} · {skillNames[lesson.skill]}{replay ? " · Practice" : ""}</span>
      <h1 ref={title} tabIndex={-1}>{lesson.title}.</h1><p>{lesson.objective}</p>
    </div>
    {lesson.challenge.kind === "mission" ? <MissionLesson id={lesson.challenge.id} skill={lesson.skill} awards={awards}
      discoveryTarget={lesson.completionCondition.kind === "discover-evidence" ? lesson.completionCondition.minimumRelevantSources : undefined}
      onResult={(result, complete) => recordLessonAttempt(lesson.id, complete, result.feedback, result.outcome, new Date().toISOString(), result.skillAwards)}
      onComplete={() => open(next ?? null)} />
      : !exercise ? <div className="academy-panel"><h2>Exercise unavailable</h2><p>Return to the path to choose another lesson.</p></div>
      : feedback ? <motion.div className="academy-feedback" data-correct={feedback === "correct"}
        initial={reduce ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <span className="academy-token" aria-hidden>{feedback === "correct" ? <Sparkle size={31} /> : "?"}</span>
        <h2 ref={heading} tabIndex={-1}>{feedback === "correct" ? "Lesson complete." : "Take another look."}</h2>
        <p>{exercise.explanation}</p>
        {feedback === "correct" ? <>
          <p>{awards.length ? awards.map(({ skill, points }) => `+${points} ${skillNames[skill]} points`).join(" · ") : "Practice complete · no repeat points"}</p>
          <Press className="v2-button" onClick={() => open(next ?? null)}>{next ? "Next mission" : "Back to Academy"} <ArrowRight size={20} /></Press>
        </> : <Press className="v2-button" onClick={() => { setFeedback(null); setChoice(null); requestAnimationFrame(() => heading.current?.focus()); }}>Try again</Press>}
      </motion.div> : <div className="academy-panel academy-exercise">
        <span className="academy-kicker">Field exercise · Choose the best note</span>
        <h2 ref={heading} tabIndex={-1}>{exercise.prompt}</h2>
        <div className="v2-options" role="group" aria-label="Field notes">
          {exercise.choices.map((option, index) => <Press key={option} aria-pressed={choice === index} onClick={() => setChoice(index)}>
            <strong>{option}</strong>{choice === index && <Check size={19} aria-hidden />}
          </Press>)}
        </div>
        <Press className="v2-button" disabled={choice === null} onClick={checkAnswer}>Check observation <ArrowRight size={20} /></Press>
      </div>}
  </section>;
}
