import { createRef } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { investigationForPlay, resolveDeduction } from "../../lib/game/investigation";
import { earnedXp } from "../../lib/player/progress";
import { StaticCaseStore } from "../../lib/store/static";
import { Result } from "./result";

it("celebrates a correct deduction but labels incorrect XP as credit for the attempt", async () => {
  const entry = await new StaticCaseStore().get("loop-in-motion");
  if (!entry) throw new Error("Missing Connect the Dots case");
  const render = (choice: string, replay = false) => {
    const result = resolveDeduction(entry, { choice });
    if (!result) throw new Error("Missing deduction result");
    return renderToStaticMarkup(<Result entry={investigationForPlay(entry)} result={result}
      xp={replay ? 0 : earnedXp(result.correct, 0)} heading={createRef<HTMLHeadingElement>()} />);
  };

  const correct = render(entry.answer);
  expect(correct).toContain("Case cracked.");
  expect(correct).toContain("+120 XP");
  expect(correct).toContain("v2-verdict-echo");

  const incorrect = render(entry.distractors[0]);
  expect(incorrect).toContain("Cold trail.");
  expect(incorrect).toContain("Your deduction was incorrect.");
  expect(incorrect).toContain("25 XP for the attempt");
  expect(incorrect).not.toContain("v2-verdict-echo");
  expect(render(entry.distractors[0], true)).toContain("Replay · 0 XP earned");
});
