import { expect, it } from "vitest";
import type { PlayerProfile } from "@/lib/contracts/index";
import { StaticCaseStore } from "../store/static";
import { recommend } from "./rank";

it("ranks different profiles against the real catalog and demotes completed cases", async () => {
  const cases = await new StaticCaseStore().list();
  const sports: PlayerProfile = {
    nickname: "Scout", avatar: { emoji: "🦊", background: "#ff9d7a" },
    interests: ["sports"], difficulty: "detective", preferredMechanics: ["connect-the-dots"],
  };
  const history: PlayerProfile = {
    ...sports, interests: ["technology", "internet-culture"], difficulty: "mastermind", preferredMechanics: ["time-warp"],
  };
  expect(recommend(cases, sports)[0].id).toBe("loop-in-motion");
  expect(recommend(cases, history)[0].id).toBe("three-views-of-the-thames");
  expect(recommend(cases, sports, ["loop-in-motion"]).at(-1)?.id).toBe("loop-in-motion");
  const archaeology = cases.find(({ mechanic }) => mechanic === "time-warp")!;
  const geography = cases.find(({ difficulty }) => difficulty === "curious")!;
  const preference = { ...sports, interests: [], preferredMechanics: [] };
  expect(recommend([archaeology, geography], { ...preference, difficulty: "mastermind" })[0]).toBe(archaeology);
  expect(recommend([archaeology, geography], { ...preference, difficulty: "curious" })[0]).toBe(geography);
});
