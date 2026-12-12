import { difficulties, interests, type Difficulty, type Interest } from "../lib/contracts/index";
import { Oriane } from "../lib/oriane/client";
import { generateCase, requestCreditQuota } from "../lib/pipeline/generate";

const [, , interest, difficulty = "curious"] = process.argv;

async function main() {
  if (!interests.includes(interest as Interest) || !difficulties.includes(difficulty as Difficulty)) {
    throw new Error("Usage: node --conditions=react-server --import tsx scripts/v2-generate.ts <interest> [difficulty]");
  }
  const client = new Oriane(requestCreditQuota);
  try {
    const entry = await generateCase(client, { interests: [interest as Interest], difficulty: difficulty as Difficulty }, []);
    console.log(JSON.stringify({ state: entry ? "ready" : "unavailable", caseId: entry?.id,
      mechanic: entry?.mechanic, evidenceIds: entry?.evidence.map(({ orianeId }) => orianeId), usage: client.searchUsage }));
  } catch (error) {
    console.error(JSON.stringify({ state: "unavailable", usage: client.searchUsage }));
    throw error;
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "Generation failed.");
  process.exitCode = 1;
});
