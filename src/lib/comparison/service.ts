import type { Comparison } from "@prisma/client";
import type { BrandView } from "../brand";
import { toBrandView } from "../brand";
import { prisma } from "../prisma";
import type { BrandType, ComparisonContent } from "../types";
import { comparisonSlug, parseComparisonSlug } from "../utils";
import { generateComparison } from "../ai/generateComparison";
import { isAIConfigured } from "../ai/client";
import { buildFallbackComparison } from "./fallback";

/**
 * Comparison orchestration: resolving slugs to brand pairs, generating content
 * (AI with a guaranteed fallback), and persisting it.
 *
 * Canonicalisation: a comparison is between an *unordered* pair of brands, but
 * URLs are ordered. We pick a single canonical order (brand slugs sorted
 * alphabetically) so there is exactly one stored row and one canonical URL per
 * pair — important for avoiding duplicate content in search engines.
 */

/** Put two brands into canonical order (alphabetical by slug). */
export function canonicalOrder(
  x: BrandView,
  y: BrandView
): [BrandView, BrandView] {
  return x.slug <= y.slug ? [x, y] : [y, x];
}

export interface ResolvedPair {
  a: BrandView;
  b: BrandView;
  type: BrandType;
  canonicalSlug: string;
}

/**
 * Resolve a "{slugA}-vs-{slugB}" slug to a canonical brand pair.
 * Returns null when the slug is malformed, a brand is missing, or the two
 * brands are different categories (we only compare like-for-like).
 */
export async function resolveComparisonSlug(
  slug: string
): Promise<ResolvedPair | null> {
  const parsed = parseComparisonSlug(slug);
  if (!parsed) return null;

  const [rowA, rowB] = await Promise.all([
    prisma.brand.findUnique({ where: { slug: parsed.slugA } }),
    prisma.brand.findUnique({ where: { slug: parsed.slugB } }),
  ]);
  if (!rowA || !rowB || rowA.id === rowB.id) return null;
  if (rowA.type !== rowB.type) return null;

  const [a, b] = canonicalOrder(toBrandView(rowA), toBrandView(rowB));
  return {
    a,
    b,
    type: a.type,
    canonicalSlug: comparisonSlug(a, b),
  };
}

/**
 * Build comparison content, preferring the AI engine and falling back to a
 * data-only comparison if the AI is unconfigured or errors.
 */
async function buildContent(
  a: BrandView,
  b: BrandView,
  type: BrandType
): Promise<{ content: ComparisonContent; source: "ai" | "fallback" }> {
  if (isAIConfigured()) {
    try {
      const content = await generateComparison(a, b, type);
      return { content, source: "ai" };
    } catch (err) {
      // Don't let an AI hiccup break the page — log and fall back.
      console.error("[comparison] AI generation failed, using fallback:", err);
    }
  }
  return { content: buildFallbackComparison(a, b, type), source: "fallback" };
}

/** Write (or overwrite) the stored comparison for a canonical pair. */
async function persist(
  a: BrandView,
  b: BrandView,
  type: BrandType,
  content: ComparisonContent,
  source: "ai" | "fallback"
): Promise<Comparison> {
  const slug = comparisonSlug(a, b);
  const data = {
    type,
    slug,
    title: content.title,
    summary: content.summary,
    verdict: content.verdict,
    // Serialise JSON columns for SQLite storage.
    prosA: JSON.stringify(content.prosA),
    consA: JSON.stringify(content.consA),
    prosB: JSON.stringify(content.prosB),
    consB: JSON.stringify(content.consB),
    comparisonTable: JSON.stringify(content.comparisonTable),
    source,
    lastGeneratedAt: new Date(),
  };

  return prisma.comparison.upsert({
    where: { brandAId_brandBId: { brandAId: a.id, brandBId: b.id } },
    create: { brandAId: a.id, brandBId: b.id, ...data },
    update: data,
  });
}

/**
 * Return the stored comparison for a pair, generating and storing it on first
 * request. Brands must already be in canonical order.
 */
export async function getOrCreateComparison(
  a: BrandView,
  b: BrandView,
  type: BrandType
): Promise<Comparison> {
  const existing = await prisma.comparison.findUnique({
    where: { brandAId_brandBId: { brandAId: a.id, brandBId: b.id } },
  });
  if (existing) return existing;

  const { content, source } = await buildContent(a, b, type);
  return persist(a, b, type, content, source);
}

/**
 * Force a fresh (re)generation for a pair and store it. Used by the admin tools
 * and the POST /api/comparisons/generate route.
 */
export async function regenerateComparison(
  a: BrandView,
  b: BrandView,
  type: BrandType
): Promise<Comparison> {
  const [ca, cb] = canonicalOrder(a, b);
  const { content, source } = await buildContent(ca, cb, type);
  return persist(ca, cb, type, content, source);
}
