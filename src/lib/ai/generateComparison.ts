import type Anthropic from "@anthropic-ai/sdk";
import type { BrandView } from "../brand";
import type { BrandType, ComparisonContent } from "../types";
import { AI_MODEL, getAnthropic } from "./client";
import {
  COMPARISON_SYSTEM_PROMPT,
  buildComparisonUserPrompt,
} from "./prompt";
import { COMPARISON_TOOL_INPUT_SCHEMA, ComparisonAISchema } from "./types";

/**
 * Generate a comparison between two brands using Claude.
 *
 * Implementation detail: we use *forced tool use* rather than free-form text.
 * The model must call the `save_comparison` tool, whose input schema is the
 * comparison shape — so we get reliable, well-formed JSON. We then validate it
 * with Zod before trusting it.
 *
 * Throws on any failure (no key, API error, malformed output). Callers that want
 * graceful degradation should use the comparison service, which falls back to a
 * data-only comparison — see src/lib/comparison/service.ts.
 */
export async function generateComparison(
  brandA: BrandView,
  brandB: BrandView,
  type: BrandType
): Promise<ComparisonContent> {
  const client = getAnthropic();

  const tool: Anthropic.Tool = {
    name: "save_comparison",
    description:
      "Save the structured head-to-head comparison between the two brands.",
    input_schema: COMPARISON_TOOL_INPUT_SCHEMA as Anthropic.Tool["input_schema"],
  };

  const response = await client.messages.create({
    model: AI_MODEL,
    max_tokens: 4096,
    system: COMPARISON_SYSTEM_PROMPT,
    tools: [tool],
    // Force the model to answer by calling our tool — guarantees JSON output.
    tool_choice: { type: "tool", name: "save_comparison" },
    messages: [
      {
        role: "user",
        content: buildComparisonUserPrompt(brandA, brandB, type),
      },
    ],
  });

  // Safety classifiers can decline a request; surface that clearly.
  // (Cast keeps this resilient across SDK versions whose StopReason union may
  // not yet include "refusal".)
  if ((response.stop_reason as string | null) === "refusal") {
    throw new Error("AI comparison was refused by the safety system.");
  }

  const toolUse = response.content.find(
    (block): block is Anthropic.ToolUseBlock => block.type === "tool_use"
  );
  if (!toolUse) {
    throw new Error("AI response did not contain a tool call.");
  }

  // `toolUse.input` is already parsed JSON; validate it against our schema so a
  // malformed payload becomes a clean error rather than a runtime surprise.
  const result = ComparisonAISchema.parse(toolUse.input);
  return result;
}
