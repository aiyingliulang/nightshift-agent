import { runAgent } from "@future-agi/omega-core";

export async function analyse(provider, name, data) {
  const instructions = name === "Scout"
    ? "Summarize dependency mismatches and Sonar status in one short sentence. HTTP 404 means unknown gate. Do not invent vulnerabilities."
    : "Give one concrete next step for the maintainer based on Scout. Never claim a passing gate without evidence. Maximum 25 words.";

  const result = await runAgent({
    name,
    instructions,
    model: provider.id,
    tools: []
  }, JSON.stringify(data), {
    providers: [provider],
    maxOutputTokens: 100
  });

  return result.content;
}
