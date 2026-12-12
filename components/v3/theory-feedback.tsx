"use client";

import { ArrowRight, Check, FileText } from "@phosphor-icons/react";
import { motion, useReducedMotion } from "motion/react";
import type { RefObject } from "react";
import type { DeductionResult, Skill, SkillAward } from "@/lib/contracts/index";
import { skillNames } from "@/lib/mastery/progress";
import { Press } from "../v2/press";
import { LessonActions } from "./lesson-chrome";

const verdicts = {
  full: "Theory proven.",
  "partial-no-evidence": "Right idea. Not yet proven.",
  "wrong-with-relevant-evidence": "Useful evidence. Different theory.",
  wrong: "This lead didn’t hold.",
} satisfies Record<DeductionResult["outcome"], string>;

export function TheoryFeedback({ result, complete, discovery, skill, awards, titleFor, heading, onRetry, onComplete }: {
  result: DeductionResult; complete: boolean; discovery: boolean; skill: Skill; awards: readonly SkillAward[];
  titleFor: (id: string) => string; heading: RefObject<HTMLHeadingElement | null>; onRetry: () => void; onComplete: () => void;
}) {
  const reduce = useReducedMotion();
  return <>
  <motion.section className="academy-feedback academy-verdict"
    initial={reduce ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
    <span className="academy-kicker">Deduction report</span>
    <h2 ref={heading} tabIndex={-1}>{verdicts[result.outcome]}</h2>
    <p>{result.feedback}</p>
    {complete && <p><strong>{discovery ? "Lesson complete · Verified a new source." : "Investigation complete."}</strong></p>}
    {discovery && !complete && <p>Pin and cite a relevant result from Detective Lens to complete this lesson.</p>}
    <div className="academy-report">
      <span className="academy-kicker"><FileText size={17} aria-hidden /> {result.outcome === "full" ? "Final reveal" : "Evidence review"}</span>
      <h3>What the evidence showed</h3>
      {result.evidenceVerdicts.length ? <ul>{result.evidenceVerdicts.map(({ orianeId, status, feedback }) =>
        <li key={orianeId}><strong>{titleFor(orianeId)}</strong><span data-status={status}>
          {status === "supporting" ? <Check size={15} aria-hidden /> : null}{status === "supporting" ? "Supporting" : status === "irrelevant" ? "Irrelevant" : "Unverified"}
        </span><p>{feedback}</p></li>)}</ul> : <p>No sources were credited. Look for a specific detail you can cite.</p>}
      <p><strong>{complete ? "Skill demonstrated" : "Skill to practice"}:</strong> {skillNames[skill]}.</p>
      {result.skillAwards.length > 0 && <p><strong>Mastery recognized by the validator:</strong> {result.skillAwards.map(({ skill, points }) =>
        `${points} ${skillNames[skill]}`).join(" · ")}</p>}
      {awards.length > 0 && <p><strong>Mastery earned:</strong> {awards.map(({ skill, points }) => `+${points} ${skillNames[skill]}`).join(" · ")}</p>}
    </div>
  </motion.section>
    <LessonActions tone={complete ? "correct" : "incorrect"}
      title={complete ? "Lesson goal met" : "Theory needs work"}
      detail={complete ? "Your evidence earned a place in the report." : "Use the evidence review above to revise your submission."}>
      <Press className="v2-button" onClick={complete ? onComplete : onRetry}>
        {complete ? "See reward" : "Revise theory"} <ArrowRight size={20} aria-hidden />
      </Press>
    </LessonActions>
  </>;
}
