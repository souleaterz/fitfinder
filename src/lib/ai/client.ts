import Anthropic from "@anthropic-ai/sdk";

/**
 * Anthropic client setup.
 *
 * The model defaults to Haiku — cheap (well under 1p per call) and plenty for
 * these structured tasks — and can be overridden with AI_MODEL. No web tools or
 * larger models are used anywhere. Everything is read lazily so the app boots
 * (and the fallback path works) even when no API key is configured.
 */

/**
 * Model used for all AI in the app (comparison writing + description drafting).
 * Defaults to Haiku. Override with AI_MODEL.
 */
export const AI_MODEL = process.env.AI_MODEL?.trim() || "claude-haiku-4-5";

/** True when an API key is present and AI generation can be attempted. */
export function isAIConfigured(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY);
}

let client: Anthropic | null = null;

/**
 * Return a singleton Anthropic client.
 * Throws if ANTHROPIC_API_KEY is missing — callers should check
 * `isAIConfigured()` first and fall back when appropriate.
 */
export function getAnthropic(): Anthropic {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error(
      "ANTHROPIC_API_KEY is not set — cannot call the AI comparison engine."
    );
  }
  if (!client) {
    client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  }
  return client;
}
