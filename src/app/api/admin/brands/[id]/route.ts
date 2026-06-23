import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { isAuthorizedAdminRequest } from "@/lib/admin";
import { brandInputSchema } from "@/lib/validation";
import { prisma } from "@/lib/prisma";
import { BRAND_TYPE_PATH } from "@/lib/types";

function asJson(value: unknown): string {
  return JSON.stringify(value);
}

/**
 * PUT /api/admin/brands/{id} — update a brand. Admin-only.
 */
export async function PUT(
  req: Request,
  { params }: { params: { id: string } }
) {
  if (!isAuthorizedAdminRequest(req)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = brandInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid brand data.", issues: parsed.error.flatten() },
      { status: 400 }
    );
  }
  const data = parsed.data;

  try {
    const brand = await prisma.brand.update({
      where: { id: params.id },
      data: {
        name: data.name,
        type: data.type,
        slug: data.slug,
        websiteUrl: data.websiteUrl ?? null,
        logoUrl: data.logoUrl ?? null,
        description: data.description,
        pricingInfo: asJson(data.pricingInfo),
        features: asJson(data.features),
        coverage: asJson(data.coverage),
        metrics: data.metrics ? asJson(data.metrics) : null,
        affiliateLink: data.affiliateLink ?? null,
      },
    });

    revalidatePath("/");
    revalidatePath(`/${BRAND_TYPE_PATH[data.type]}`);

    return NextResponse.json({ brand });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError) {
      if (err.code === "P2025") {
        return NextResponse.json(
          { error: "Brand not found." },
          { status: 404 }
        );
      }
      if (err.code === "P2002") {
        return NextResponse.json(
          { error: `A brand with the slug '${data.slug}' already exists.` },
          { status: 409 }
        );
      }
    }
    console.error("[api/admin/brands/[id] PUT] failed:", err);
    return NextResponse.json(
      { error: "Failed to update brand." },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/admin/brands/{id} — delete a brand (and its comparisons). Admin-only.
 */
export async function DELETE(
  req: Request,
  { params }: { params: { id: string } }
) {
  if (!isAuthorizedAdminRequest(req)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    await prisma.brand.delete({ where: { id: params.id } });
    revalidatePath("/");
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === "P2025"
    ) {
      return NextResponse.json({ error: "Brand not found." }, { status: 404 });
    }
    console.error("[api/admin/brands/[id] DELETE] failed:", err);
    return NextResponse.json(
      { error: "Failed to delete brand." },
      { status: 500 }
    );
  }
}
