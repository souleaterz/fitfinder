import type Anthropic from "@anthropic-ai/sdk";
import { BRAND_TYPE_SINGULAR, type BrandType } from "../types";
import { AI_MODEL, getAnthropic } from "./client";

/**
 * Draft a short, neutral brand description with the (cheap, Haiku) comparison
 * model. No web tools — it uses the details already entered in the form plus
 * general knowledge, and the result is a draft the admin reviews before saving.
 */
export async function describeBrand(input: {
  name: string;
  type: BrandType;
  context?: string;
}): Promise<string> {
  const client = getAnthropic();
  const noun = BRAND_TYPE_SINGULAR[input.type];

  const system =
    "You write short, neutral, factual descriptions of UK fitness brands for a comparison website. Use British English. No hype, no marketing language, no superlatives. Write 1-2 sentences. Output only the description text, nothing else.";

  const user =
    `Write a 1-2 sentence description of "${input.name}", a UK ${noun}.` +
    (input.context
      ? `\n\nKnown details:\n${input.context}\n\nBase the description on these details where possible. Don't invent specifics you're unsure about.`
      : "");

  const response = await client.messages.create({
    model: AI_MODEL,
    max_tokens: 300,
    system,
    messages: [{ role: "user", content: user }],
  });

  const text = response.content
    .find((b): b is Anthropic.TextBlock => b.type === "text")
    ?.text?.trim();

  if (!text) throw new Error("No description was returned.");
  return text;
}
