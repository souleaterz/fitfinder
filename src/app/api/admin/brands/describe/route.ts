import { NextResponse } from "next/server";
import { z } from "zod";
import { isAuthorizedAdminRequest } from "@/lib/admin";
import { brandTypeSchema } from "@/lib/validation";
import { isAIConfigured } from "@/lib/ai/client";
import { describeBrand } from "@/lib/ai/describe";

const bodySchema = z.object({
  name: z.string().min(1),
  type: brandTypeSchema,
  context: z.string().optional(),
});

/**
 * POST /api/admin/brands/describe
 * Body: { name, type, context? }
 *
 * Returns a short AI-drafted description for the admin to review. Admin-only.
 * Uses the cheap Haiku model — no web access.
 */
export async function POST(req: Request) {
  if (!isAuthorizedAdminRequest(req)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }
  if (!isAIConfigured()) {
    return NextResponse.json(
      { error: "AI is not configured. Set ANTHROPIC_API_KEY." },
      { status: 400 }
    );
  }

  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Enter a brand name and category first." },
      { status: 400 }
    );
  }

  try {
    const description = await describeBrand(parsed.data);
    return NextResponse.json({ description });
  } catch (err) {
    console.error("[api/admin/brands/describe] failed:", err);
    const raw = err instanceof Error ? err.message : "";
    let message = "Couldn't draft a description. Try again.";
    if (/credit balance/i.test(raw)) {
      message =
        "Your Anthropic credit balance is too low. Top up at console.anthropic.com, then try again.";
    } else if (/authentication|invalid x-api-key|401/i.test(raw)) {
      message = "The Anthropic API key is missing or invalid.";
    }
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
