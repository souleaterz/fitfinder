import { NextResponse } from "next/server";
import { getAllBrands } from "@/lib/data";
import { brandTypeSchema } from "@/lib/validation";

/**
 * GET /api/brands
 * Optional query: ?type=gym|meal_prep|app
 *
 * Returns all brands, or those of a single category.
 */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const typeParam = searchParams.get("type");

  let type;
  if (typeParam) {
    const parsed = brandTypeSchema.safeParse(typeParam);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid type. Use gym, meal_prep or app." },
        { status: 400 }
      );
    }
    type = parsed.data;
  }

  try {
    const brands = await getAllBrands(type);
    return NextResponse.json({ brands });
  } catch (err) {
    console.error("[api/brands] failed:", err);
    return NextResponse.json(
      { error: "Failed to load brands." },
      { status: 500 }
    );
  }
}
