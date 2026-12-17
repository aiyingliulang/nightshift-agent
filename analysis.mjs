import {facts, actions} from "./policy.mjs";
import { runAgent } from "@future-agi/omega-core";

export async function analyse(provider, name, data) {
  const scout = name === "Scout";
  const evidence = scout ? facts(data) : data.evidence;
  const choices = actions(evidence);
  const instructions = scout
    ? "In one sentence summarize the provided facts. An empty changes list means every known version matches. Sonar HTTP 404 means no gate result."
    : "Select the highest priority safe action from choices based on the evidence and scout note. Reply with its number only, starting at 1.";
  const input = scout ? evidence : {...data, choices: choices.map((v,i)=>[i+1,v])};

  const result = await runAgent({
    name,
    instructions,
    model: provider.id,
    tools: []
  }, JSON.stringify(input), {
    providers: [provider],
    maxOutputTokens: 100
  });

  const reply = result.content.trim();
  if (!reply) throw new Error("Empty Omega response");
  if (scout) return {evidence, note:reply};
  const pick = Number.parseInt(reply,10);
  return {reply, action:choices[pick-1] ?? choices[0]};
}
