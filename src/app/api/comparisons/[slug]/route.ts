import { NextResponse } from "next/server";
import {
  getOrCreateComparison,
  resolveComparisonSlug,
} from "@/lib/comparison/service";
import { comparisonRowToContent } from "@/lib/data";

/**
 * GET /api/comparisons/{slug}
 *
 * Resolves a "{slugA}-vs-{slugB}" slug to a brand pair and returns the stored
 * comparison, generating it on first request. Responds with the canonical slug
 * so clients can correct non-canonical URLs.
 */
export async function GET(
  _req: Request,
  { params }: { params: { slug: string } }
) {
  try {
    const resolved = await resolveComparisonSlug(params.slug);
    if (!resolved) {
      return NextResponse.json(
        { error: "No comparison exists for that pair of brands." },
        { status: 404 }
      );
    }

    const { a, b, type, canonicalSlug } = resolved;
    const comparison = await getOrCreateComparison(a, b, type);

    return NextResponse.json({
      canonicalSlug,
      type,
      brandA: { name: a.name, slug: a.slug },
      brandB: { name: b.name, slug: b.slug },
      source: comparison.source,
      lastGeneratedAt: comparison.lastGeneratedAt,
      comparison: comparisonRowToContent(comparison),
    });
  } catch (err) {
    console.error("[api/comparisons/[slug]] failed:", err);
    return NextResponse.json(
      { error: "Failed to load comparison." },
      { status: 500 }
    );
  }
}
