import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAuthorizedAdminRequest } from "@/lib/admin";
import { generateComparisonSchema } from "@/lib/validation";
import { getBrandBySlug, comparisonRowToContent } from "@/lib/data";
import { regenerateComparison } from "@/lib/comparison/service";

/**
 * POST /api/comparisons/generate
 * Body: { brandASlug, brandBSlug, type? }
 *
 * (Re)generates a comparison via the AI engine (falling back to the data-only
 * builder) and stores it. Admin-only because it triggers a paid AI call.
 */
export async function POST(req: Request) {
  if (!isAuthorizedAdminRequest(req)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = generateComparisonSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid body.", issues: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { brandASlug, brandBSlug, type } = parsed.data;
  if (brandASlug === brandBSlug) {
    return NextResponse.json(
      { error: "Choose two different brands." },
      { status: 400 }
    );
  }

  const [a, b] = await Promise.all([
    getBrandBySlug(brandASlug),
    getBrandBySlug(brandBSlug),
  ]);
  if (!a || !b) {
    return NextResponse.json(
      { error: "One or both brands were not found." },
      { status: 404 }
    );
  }
  if (a.type !== b.type) {
    return NextResponse.json(
      { error: "Both brands must be in the same category." },
      { status: 400 }
    );
  }
  if (type && type !== a.type) {
    return NextResponse.json(
      { error: `Type '${type}' does not match the brands' category '${a.type}'.` },
      { status: 400 }
    );
  }

  try {
    const comparison = await regenerateComparison(a, b, a.type);
    // Refresh the public page so visitors see the new content immediately.
    revalidatePath(`/compare/${comparison.slug}`);

    return NextResponse.json({
      ok: true,
      slug: comparison.slug,
      source: comparison.source,
      comparison: comparisonRowToContent(comparison),
    });
  } catch (err) {
    console.error("[api/comparisons/generate] failed:", err);
    return NextResponse.json(
      { error: "Failed to generate comparison." },
      { status: 500 }
    );
  }
}
