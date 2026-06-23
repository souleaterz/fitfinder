import type { BrandView } from "../brand";
import type {
  BrandType,
  ComparisonContent,
  ComparisonRow,
  FeatureItem,
} from "../types";
import { BRAND_TYPE_SINGULAR } from "../types";
import { formatPricingHeadline } from "../utils";

/**
 * Build a comparison from raw brand data only — no AI involved.
 *
 * This is used in three situations:
 *   1. As the fallback when the AI engine is unavailable or errors.
 *   2. By the seed script, so `db:seed` works fully offline.
 *   3. As a baseline the AI is asked to improve on (never to fabricate beyond).
 *
 * It is intentionally conservative: every statement is derived directly from the
 * structured data, so it can never be wrong or hyped.
 */
export function buildFallbackComparison(
  a: BrandView,
  b: BrandView,
  type: BrandType
): ComparisonContent {
  const table = buildTable(a, b, type);
  const { prosA, consA, prosB, consB } = derivePnC(a, b);

  return {
    title: `${a.name} vs ${b.name}`,
    summary: buildSummary(a, b, type),
    verdict: buildVerdict(a, b),
    prosA,
    consA,
    prosB,
    consB,
    comparisonTable: table,
  };
}

// ---------------------------------------------------------------------------
// Table
// ---------------------------------------------------------------------------

function buildTable(
  a: BrandView,
  b: BrandView,
  type: BrandType
): ComparisonRow[] {
  const rows: ComparisonRow[] = [];

  // --- Pricing ---
  rows.push({
    feature: "Starting price",
    brandA: formatPricingHeadline(a.pricingInfo),
    brandB: formatPricingHeadline(b.pricingInfo),
    category: "pricing",
  });

  rows.push({
    feature: "Free trial / free tier",
    brandA: freeAccessLabel(a),
    brandB: freeAccessLabel(b),
    category: "pricing",
  });

  // --- Coverage (label depends on category) ---
  rows.push({
    feature: coverageLabel(type),
    brandA: coverageValue(a),
    brandB: coverageValue(b),
    category: "coverage",
  });

  // --- Features (union of labels across both brands) ---
  for (const label of unionFeatureLabels(a, b)) {
    rows.push({
      feature: label,
      brandA: featureValue(a.features, label),
      brandB: featureValue(b.features, label),
      category: "features",
    });
  }

  // --- Metrics (only labels present on both sides) ---
  if (a.metrics && b.metrics) {
    const bLabels = new Map(b.metrics.map((m) => [m.label, m.value]));
    for (const metric of a.metrics) {
      if (bLabels.has(metric.label)) {
        rows.push({
          feature: metric.label,
          brandA: metric.value,
          brandB: bLabels.get(metric.label) as string,
          category: "other",
        });
      }
    }
  }

  return rows;
}

function coverageLabel(type: BrandType): string {
  switch (type) {
    case "gym":
      return "UK coverage";
    case "meal_prep":
      return "Delivery";
    case "app":
      return "Platforms";
  }
}

function coverageValue(brand: BrandView): string {
  const c = brand.coverage;
  if (brand.type === "app" && c.platforms?.length) {
    return c.platforms.join(", ");
  }
  if (brand.type === "gym" && c.locationCount) {
    return `${c.locationCount}+ locations`;
  }
  return c.summary;
}

function freeAccessLabel(brand: BrandView): string {
  const p = brand.pricingInfo;
  if (p.freeTrialDays) return `${p.freeTrialDays}-day free trial`;
  if (p.hasFreeTier) return "Free tier available";
  return "No";
}

function unionFeatureLabels(a: BrandView, b: BrandView): string[] {
  const labels: string[] = [];
  const seen = new Set<string>();
  for (const item of [...a.features, ...b.features]) {
    if (!seen.has(item.label)) {
      seen.add(item.label);
      labels.push(item.label);
    }
  }
  return labels;
}

function featureValue(features: FeatureItem[], label: string): string {
  const match = features.find((f) => f.label === label);
  if (!match) return "—";
  if (typeof match.value === "boolean") return match.value ? "Yes" : "No";
  return match.value;
}

// ---------------------------------------------------------------------------
// Summary & verdict
// ---------------------------------------------------------------------------

function buildSummary(a: BrandView, b: BrandView, type: BrandType): string {
  const noun = BRAND_TYPE_SINGULAR[type];
  const priceA = formatPricingHeadline(a.pricingInfo);
  const priceB = formatPricingHeadline(b.pricingInfo);
  return (
    `${a.name} and ${b.name} are both UK ${noun} options. ` +
    `${a.name} is priced at ${priceA.toLowerCase()}, while ${b.name} is ${priceB.toLowerCase()}. ` +
    `The right choice depends on the features and coverage that matter most to you — ` +
    `compare the details below.`
  );
}

function buildVerdict(a: BrandView, b: BrandView): string {
  const fromA = a.pricingInfo.from;
  const fromB = b.pricingInfo.from;

  if (fromA !== undefined && fromB !== undefined && fromA !== fromB) {
    const cheaper = fromA < fromB ? a : b;
    const dearer = fromA < fromB ? b : a;
    return (
      `${cheaper.name} is the better pick if budget is your priority. ` +
      `${dearer.name} is worth considering if its features or coverage line up ` +
      `better with what you need.`
    );
  }

  return (
    `${a.name} and ${b.name} are closely matched on price — ` +
    `choose based on which features and coverage suit you best.`
  );
}

// ---------------------------------------------------------------------------
// Pros & cons
// ---------------------------------------------------------------------------

function derivePnC(a: BrandView, b: BrandView) {
  const prosA: string[] = [];
  const consA: string[] = [];
  const prosB: string[] = [];
  const consB: string[] = [];

  // Price
  const fromA = a.pricingInfo.from;
  const fromB = b.pricingInfo.from;
  if (fromA !== undefined && fromB !== undefined && fromA !== fromB) {
    if (fromA < fromB) {
      prosA.push("Lower starting price");
      consB.push("Higher starting price");
    } else {
      prosB.push("Lower starting price");
      consA.push("Higher starting price");
    }
  }

  // Free access
  if (a.pricingInfo.freeTrialDays || a.pricingInfo.hasFreeTier) {
    prosA.push(freeAccessLabel(a));
  }
  if (b.pricingInfo.freeTrialDays || b.pricingInfo.hasFreeTier) {
    prosB.push(freeAccessLabel(b));
  }

  // Coverage (gyms)
  const locA = a.coverage.locationCount;
  const locB = b.coverage.locationCount;
  if (locA && locB && locA !== locB) {
    if (locA > locB) prosA.push("More UK locations");
    else prosB.push("More UK locations");
  }

  // Feature breadth
  const featA = countTrue(a);
  const featB = countTrue(b);
  if (featA > featB) prosA.push("Broader set of included features");
  else if (featB > featA) prosB.push("Broader set of included features");

  // Guarantee each list has at least one honest, generic entry.
  ensureNonEmpty(prosA, `${a.name} covers the essentials for most people`);
  ensureNonEmpty(prosB, `${b.name} covers the essentials for most people`);
  ensureNonEmpty(consA, "Fewer standout advantages on the data we compared");
  ensureNonEmpty(consB, "Fewer standout advantages on the data we compared");

  return { prosA, consA, prosB, consB };
}

/** Count boolean features that are `true` plus any string features present. */
function countTrue(brand: BrandView): number {
  return brand.features.filter((f) =>
    typeof f.value === "boolean" ? f.value : Boolean(f.value)
  ).length;
}

function ensureNonEmpty(list: string[], fallback: string): void {
  if (list.length === 0) list.push(fallback);
}
