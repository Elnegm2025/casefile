"use client";

import { ArrowRight, Check } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import { starterChapter, starterExercises } from "@/lib/academy/chapter";
import type { Lesson } from "@/lib/contracts/index";
import { academyBadges, masteryFrom, skillNames, type AcademyProgress } from "@/lib/mastery/progress";
import { recordLessonAttempt } from "@/lib/player/local";
import { Press } from "../v2/press";
import { LessonActions, LessonCelebration, LessonHeader, type RewardStatistics } from "./lesson-chrome";
import { MissionLesson } from "./mission";

export function LessonRunner({ lesson, progress, open }: {
  lesson: Lesson; progress: AcademyProgress; open: (id: string | null) => void;
}) {
  const exercise = lesson.challenge.kind === "exercise" ? starterExercises[lesson.challenge.id] : undefined;
  const [choice, setChoice] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<"correct" | "incorrect" | null>(null);
  const [stage, setStage] = useState(1);
  const [celebration, setCelebration] = useState<RewardStatistics | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => { title.current?.focus(); }, []);
  const next = lesson.unlocks[0];
  const [replay] = useState(() => progress.completed.includes(lesson.id));
  const today = new Date().toISOString().slice(0, 10);
  const currentPoints = masteryFrom(progress, today).skills[lesson.skill].points;
  const [oldPoints] = useState(currentPoints);
  const [oldBadges] = useState(() => academyBadges(progress.completed));
  const [startingAttempt] = useState(progress.attempts[lesson.id] ?? 0);
  const awards = Object.values(progress.awards).filter((record) =>
    record?.lessonId === lesson.id && record.attempt > startingAttempt).flatMap((record) => record?.awards ?? []);
  const checkAnswer = () => {
    if (!exercise || choice === null || feedback) return;
    const correct = exercise.correct === choice;
    recordLessonAttempt(lesson.id, correct, exercise.explanation, "exercise", new Date().toISOString());
    setFeedback(correct ? "correct" : "incorrect");
  };
  const isMission = lesson.challenge.kind === "mission";
  const advance = () => open(next ?? null);
  return <section className="academy-lesson">
    <LessonHeader value={isMission ? stage : feedback ? 2 : 1} steps={isMission ? 3 : 2} onClose={() => open(null)} />
    <div className="academy-run-heading">
      <span className="academy-kicker">Lesson {starterChapter.lessons.indexOf(lesson) + 1} / {starterChapter.lessons.length} · {skillNames[lesson.skill]}{replay ? " · Practice" : ""}</span>
      <h1 ref={title} tabIndex={-1}>{lesson.title}.</h1><p>{lesson.objective}</p>
    </div>
    {lesson.challenge.kind === "mission" ? <MissionLesson id={lesson.challenge.id} skill={lesson.skill} awards={awards}
      discoveryTarget={lesson.completionCondition.kind === "discover-evidence" ? lesson.completionCondition.minimumRelevantSources : undefined}
      onResult={(result, complete) => recordLessonAttempt(lesson.id, complete, result.feedback, result.outcome, new Date().toISOString(), result.skillAwards)}
      onStep={setStage} onComplete={setCelebration} />
      : !exercise ? <div className="academy-panel"><h2>Exercise unavailable</h2><p>Return to the path to choose another lesson.</p></div>
      : <div className="academy-exercise">
        <span className="academy-kicker">Field exercise · Choose the best note</span>
        <h2 ref={heading} tabIndex={-1}>{exercise.prompt}</h2>
        <div className="v2-options" role="group" aria-label="Field notes">
          {exercise.choices.map((option, index) => <Press key={option} aria-pressed={choice === index} disabled={!!feedback}
            data-checked={feedback && (index === exercise.correct ? "correct" : choice === index ? "incorrect" : undefined)}
            onClick={() => setChoice(index)}>
            <strong>{option}</strong>{choice === index && <Check size={19} aria-hidden />}
          </Press>)}
        </div>
        <LessonActions tone={feedback ?? undefined} title={feedback === "correct" ? "Good eye." : feedback ? "Take another look." : undefined}
          detail={feedback ? exercise.explanation : undefined}>
          {feedback ? <Press className="v2-button" onClick={() => {
            if (feedback === "correct") setCelebration({ accuracy: "100%", evidenceUsed: 0 });
            else { setFeedback(null); setChoice(null); requestAnimationFrame(() => heading.current?.focus()); }
          }}>{feedback === "correct" ? "Continue" : "Try again"} <ArrowRight size={20} aria-hidden /></Press>
            : <Press className="v2-button" disabled={choice === null} onClick={checkAnswer}>Check observation <ArrowRight size={20} aria-hidden /></Press>}
        </LessonActions>
      </div>}
    {celebration && <LessonCelebration skill={lesson.skill} oldPoints={oldPoints} newPoints={currentPoints}
      xp={awards.reduce((sum, award) => sum + award.points, 0)} badges={academyBadges(progress.completed).filter((badge) => !oldBadges.includes(badge))}
      stats={celebration} replay={replay} hasNext={!!next} onNext={advance} onClose={() => open(null)} />}
  </section>;
}
