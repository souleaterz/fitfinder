import { z } from "zod";
import type { ComparisonContent } from "../types";

/**
 * The structured output we ask Claude to produce.
 *
 * We define the contract twice, intentionally:
 *   - `ComparisonAISchema` (Zod) validates whatever comes back from the model.
 *   - `COMPARISON_TOOL_INPUT_SCHEMA` (JSON Schema) is handed to the model as a
 *     forced tool, which makes the response reliably match the shape.
 *
 * Keep the two in sync. The Zod result type is asserted to be assignable to the
 * app-wide `ComparisonContent` at the bottom of this file.
 */

export const ComparisonRowSchema = z.object({
  feature: z.string(),
  brandA: z.string(),
  brandB: z.string(),
  category: z.enum(["pricing", "features", "coverage", "other"]),
});

/**
 * Smaller models (e.g. Haiku) sometimes return pros/cons as a single newline- or
 * semicolon-separated string instead of a JSON array. Accept either form and
 * always normalise to a string[].
 */
function splitToList(input: string): string[] {
  return input
    .split(/\r?\n|;/)
    .map((s) =>
      s
        .replace(/^[\s\-*••]+/, "") // leading bullets/dashes
        .replace(/^\d+[.)]\s*/, "") // leading "1." / "1)" numbering
        .trim()
    )
    .filter((s) => s.length > 0);
}

const stringListSchema = z.union([
  z.array(z.string()),
  z.string().transform(splitToList),
]);

export const ComparisonAISchema = z.object({
  title: z.string(),
  summary: z.string(),
  verdict: z.string(),
  prosA: stringListSchema,
  consA: stringListSchema,
  prosB: stringListSchema,
  consB: stringListSchema,
  comparisonTable: z.array(ComparisonRowSchema),
});

export type ComparisonAIResult = z.infer<typeof ComparisonAISchema>;

// Compile-time guarantee that the AI result satisfies the shared content shape.
// (If the shapes drift, this line will fail to type-check.)
const _assertAssignable: ComparisonContent = {} as ComparisonAIResult;
void _assertAssignable;

/**
 * JSON Schema mirror of `ComparisonAISchema`, used as the input schema of the
 * `save_comparison` tool. Forcing this tool guarantees well-formed JSON output.
 */
export const COMPARISON_TOOL_INPUT_SCHEMA = {
  type: "object" as const,
  properties: {
    title: {
      type: "string",
      description:
        "Plain comparison title, e.g. 'PureGym vs JD Gym'. No marketing language.",
    },
    summary: {
      type: "string",
      description:
        "2-4 sentence neutral overview of how the two options differ. UK English.",
    },
    verdict: {
      type: "string",
      description:
        "One or two sentences of honest guidance on who each option suits best.",
    },
    prosA: {
      type: "array",
      items: { type: "string" },
      description: "3-5 concise, factual advantages of the first brand.",
    },
    consA: {
      type: "array",
      items: { type: "string" },
      description: "2-4 concise, factual drawbacks of the first brand.",
    },
    prosB: {
      type: "array",
      items: { type: "string" },
      description: "3-5 concise, factual advantages of the second brand.",
    },
    consB: {
      type: "array",
      items: { type: "string" },
      description: "2-4 concise, factual drawbacks of the second brand.",
    },
    comparisonTable: {
      type: "array",
      description:
        "Feature-by-feature rows. Cover pricing, coverage and key features.",
      items: {
        type: "object",
        properties: {
          feature: { type: "string", description: "What is being compared." },
          brandA: { type: "string", description: "Value for the first brand." },
          brandB: { type: "string", description: "Value for the second brand." },
          category: {
            type: "string",
            enum: ["pricing", "features", "coverage", "other"],
          },
        },
        required: ["feature", "brandA", "brandB", "category"],
        additionalProperties: false,
      },
    },
  },
  required: [
    "title",
    "summary",
    "verdict",
    "prosA",
    "consA",
    "prosB",
    "consB",
    "comparisonTable",
  ],
  additionalProperties: false,
};
