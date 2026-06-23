import { NextResponse } from "next/server";
import { getBrandBySlug } from "@/lib/data";

/**
 * GET /api/brands/{slug}
 * Returns a single brand with its parsed pricing/features/coverage/metrics.
 */
export async function GET(
  _req: Request,
  { params }: { params: { slug: string } }
) {
  try {
    const brand = await getBrandBySlug(params.slug);
    if (!brand) {
      return NextResponse.json({ error: "Brand not found." }, { status: 404 });
    }
    return NextResponse.json({ brand });
  } catch (err) {
    console.error("[api/brands/[slug]] failed:", err);
    return NextResponse.json(
      { error: "Failed to load brand." },
      { status: 500 }
    );
  }
}
