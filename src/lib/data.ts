import type { Comparison } from "@prisma/client";
import { prisma } from "./prisma";
import { toBrandView, type BrandView } from "./brand";
import type {
  BrandType,
  ComparisonContent,
  ComparisonRow,
} from "./types";

/**
 * Centralised database reads used by pages and API routes.
 * Keeping them here means the rendering layer never touches Prisma directly.
 */

// ---------------------------------------------------------------------------
// Brands
// ---------------------------------------------------------------------------

export async function getAllBrands(type?: BrandType): Promise<BrandView[]> {
  const rows = await prisma.brand.findMany({
    where: type ? { type } : undefined,
    orderBy: { name: "asc" },
  });
  return rows.map(toBrandView);
}

export async function getBrandBySlug(slug: string): Promise<BrandView | null> {
  const row = await prisma.brand.findUnique({ where: { slug } });
  return row ? toBrandView(row) : null;
}

export async function getBrandById(id: string): Promise<BrandView | null> {
  const row = await prisma.brand.findUnique({ where: { id } });
  return row ? toBrandView(row) : null;
}

// ---------------------------------------------------------------------------
// Comparisons
// ---------------------------------------------------------------------------

/** A lightweight comparison shape for cards and lists. */
export interface ComparisonListItem {
  slug: string;
  title: string;
  summary: string;
  verdict: string;
  type: BrandType;
  source: string;
  brandA: { name: string; slug: string; logoUrl: string | null };
  brandB: { name: string; slug: string; logoUrl: string | null };
}

const brandSelect = { select: { name: true, slug: true, logoUrl: true } };

export async function getComparisons(options?: {
  type?: BrandType;
  limit?: number;
}): Promise<ComparisonListItem[]> {
  const rows = await prisma.comparison.findMany({
    where: options?.type ? { type: options.type } : undefined,
    orderBy: { updatedAt: "desc" },
    take: options?.limit,
    include: { brandA: brandSelect, brandB: brandSelect },
  });

  return rows.map((c) => ({
    slug: c.slug,
    title: c.title,
    summary: c.summary,
    verdict: c.verdict,
    type: c.type as BrandType,
    source: c.source,
    brandA: c.brandA,
    brandB: c.brandB,
  }));
}

/** All comparison slugs — used to build the sitemap. */
export async function getAllComparisonSlugs(): Promise<
  { slug: string; updatedAt: Date }[]
> {
  return prisma.comparison.findMany({
    select: { slug: true, updatedAt: true },
    orderBy: { updatedAt: "desc" },
  });
}

/** Parse a stored Comparison row's JSON columns into the typed content shape. */
export function comparisonRowToContent(c: Comparison): ComparisonContent {
  return {
    title: c.title,
    summary: c.summary,
    verdict: c.verdict,
    prosA: JSON.parse(c.prosA) as string[],
    consA: JSON.parse(c.consA) as string[],
    prosB: JSON.parse(c.prosB) as string[],
    consB: JSON.parse(c.consB) as string[],
    comparisonTable: JSON.parse(c.comparisonTable) as ComparisonRow[],
  };
}
