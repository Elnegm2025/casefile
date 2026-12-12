"use client";

import { ArrowRight, Check } from "@phosphor-icons/react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { submitDeduction } from "@/app/play/cases/actions";
import { starterChapter } from "@/lib/academy/chapter";
import type { Lesson } from "@/lib/contracts/index";
import { exhibitLabel, type InvestigationCase } from "@/lib/game/investigation";
import { academyBadges, masteryFrom, skillNames, type AcademyProgress } from "@/lib/mastery/progress";
import { recordLessonAttempt } from "@/lib/player/local";
import { Press } from "../v2/press";
import { LessonActions, LessonCelebration, LessonHeader, type RewardStatistics } from "./lesson-chrome";
import { MissionLesson } from "./mission";

export function LessonRunner({ lesson, entry, progress, open }: {
  lesson: Lesson; entry?: InvestigationCase; progress: AcademyProgress; open: (id: string | null) => void;
}) {
  const [choice, setChoice] = useState("");
  const [feedback, setFeedback] = useState<{ correct: boolean; answer: string; summary: string } | null>(null);
  const [activeExhibit, setActiveExhibit] = useState(0);
  const [seen, setSeen] = useState<readonly number[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const attempt = useRef<AbortController | null>(null);
  const [stage, setStage] = useState(1);
  const [celebration, setCelebration] = useState<RewardStatistics | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => { title.current?.focus(); return () => attempt.current?.abort(); }, []);
  const next = lesson.unlocks[0];
  const [replay] = useState(() => progress.completed.includes(lesson.id));
  const today = new Date().toISOString().slice(0, 10);
  const currentPoints = masteryFrom(progress, today).skills[lesson.skill].points;
  const [oldPoints] = useState(currentPoints);
  const [oldBadges] = useState(() => academyBadges(progress.completed));
  const [startingAttempt] = useState(progress.attempts[lesson.id] ?? 0);
  const awards = Object.values(progress.awards).filter((record) =>
    record?.lessonId === lesson.id && record.attempt > startingAttempt).flatMap((record) => record?.awards ?? []);
  const checkAnswer = async () => {
    if (!entry || !choice || feedback || attempt.current) return;
    const controller = new AbortController();
    attempt.current = controller;
    setBusy(true);
    setError("");
    try {
      const result = await submitDeduction(entry.id, { choice });
      if (controller.signal.aborted) return;
      if (!result) { setError("This answer could not be checked. Try again."); return; }
      recordLessonAttempt(lesson.id, result.correct, result.summary, "exercise", new Date().toISOString());
      setFeedback({ correct: result.correct, answer: result.answer, summary: result.summary });
    } catch {
      if (!controller.signal.aborted) setError("Couldn’t check your answer. Try again.");
    } finally {
      attempt.current = null;
      if (!controller.signal.aborted) setBusy(false);
    }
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
      : !entry || !entry.options.length ? <div className="academy-panel"><h2>Case unavailable</h2><p>Return to the path to choose another lesson.</p></div>
      : <div className="academy-exercise">
        <span className="academy-kicker">Field exercise · {entry.title}</span>
        <h2 ref={heading} tabIndex={-1}>{entry.question}</h2>
        <div className="academy-case-evidence">
          <div className="v2-chips" role="group" aria-label="Evidence exhibits">
            {entry.evidence.map(({ key }, index) => <Press key={key} aria-pressed={activeExhibit === index}
              onClick={() => { setActiveExhibit(index); setSeen([...new Set([...seen, index])]); }}>{exhibitLabel(index)}</Press>)}
          </div>
          {entry.evidence[activeExhibit]?.thumbnailUrl && <Image className="academy-case-still" src={entry.evidence[activeExhibit].thumbnailUrl}
            alt={`Reviewed still for ${exhibitLabel(activeExhibit)}`} width={640} height={360} unoptimized />}
          {entry.evidence[activeExhibit]?.clue && <p>{entry.evidence[activeExhibit].clue}</p>}
        </div>
        <div className="v2-options" role="group" aria-label="Field notes">
          {entry.options.map((option) => <Press key={option} aria-pressed={choice === option} disabled={busy || !!feedback}
            data-checked={feedback && (option === feedback.answer ? "correct" : choice === option ? "incorrect" : undefined)}
            onClick={() => setChoice(option)}>
            <strong>{option}</strong>{choice === option && <Check size={19} aria-hidden />}
          </Press>)}
        </div>
        <LessonActions tone={feedback?.correct ? "correct" : feedback || error ? "incorrect" : undefined}
          title={feedback?.correct ? "Good eye." : feedback ? "Take another look." : error ? "Check unavailable" : undefined} detail={feedback?.summary || error}>
          {feedback ? <Press className="v2-button" onClick={() => {
            if (feedback.correct) setCelebration({ accuracy: "100%", evidenceUsed: new Set([0, ...seen]).size });
            else { setFeedback(null); setChoice(""); requestAnimationFrame(() => heading.current?.focus()); }
          }}>{feedback.correct ? "Continue" : "Try again"} <ArrowRight size={20} aria-hidden /></Press>
            : <Press className="v2-button" disabled={busy || !choice} onClick={checkAnswer}>{busy ? "Checking answer…" : "Check answer"} <ArrowRight size={20} aria-hidden /></Press>}
        </LessonActions>
      </div>}
    {celebration && <LessonCelebration skill={lesson.skill} oldPoints={oldPoints} newPoints={currentPoints}
      xp={awards.reduce((sum, award) => sum + award.points, 0)} badges={academyBadges(progress.completed).filter((badge) => !oldBadges.includes(badge))}
      stats={celebration} replay={replay} hasNext={!!next} onNext={advance} onClose={() => open(null)} />}
  </section>;
}
