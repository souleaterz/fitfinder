/**
 * Shared domain types.
 *
 * Prisma stores the comparison-relevant data in JSON columns (so we can evolve
 * categories without migrations). These types describe the *shape* of that JSON
 * and are used everywhere we read brand data: seed script, components, the AI
 * engine and the API routes.
 *
 * Keep these in sync with the JSON written by `prisma/seed.ts`.
 */

export type BrandType = "gym" | "meal_prep" | "app";

/** Human-readable label for each category, used in nav and headings. */
export const BRAND_TYPE_LABELS: Record<BrandType, string> = {
  gym: "Gyms",
  meal_prep: "Meal Prep",
  app: "Fitness Apps",
};

/** Singular label, e.g. for "Compare gym memberships". */
export const BRAND_TYPE_SINGULAR: Record<BrandType, string> = {
  gym: "gym",
  meal_prep: "meal prep service",
  app: "fitness app",
};

/** Route segment for each category, e.g. /gyms, /meal-prep, /apps. */
export const BRAND_TYPE_PATH: Record<BrandType, string> = {
  gym: "gyms",
  meal_prep: "meal-prep",
  app: "apps",
};

// ---------------------------------------------------------------------------
// Pricing
// ---------------------------------------------------------------------------

export type PricingUnit =
  | "per month"
  | "per week"
  | "per meal"
  | "per year"
  | "one-off";

export interface PricingPlan {
  name: string;
  /** Price in the listed currency. `null` means custom / not publicly listed. */
  price: number | null;
  unit: PricingUnit;
  notes?: string;
}

export interface PricingInfo {
  /** ISO currency code, e.g. "GBP". */
  currency: string;
  /** Headline lowest price, used for at-a-glance comparison. */
  from?: number;
  fromUnit?: PricingUnit;
  freeTrialDays?: number;
  hasFreeTier?: boolean;
  plans: PricingPlan[];
}

// ---------------------------------------------------------------------------
// Features — a flat list of labelled values that maps cleanly to a table row.
// ---------------------------------------------------------------------------

export interface FeatureItem {
  label: string;
  /** `true`/`false` renders as a tick/cross; strings render as-is. */
  value: string | boolean;
}

export type Features = FeatureItem[];

// ---------------------------------------------------------------------------
// Coverage — what "where / how do I use it" looks like per category.
// ---------------------------------------------------------------------------

export interface Coverage {
  /** One-line summary, always present. */
  summary: string;
  /** Gyms: number of UK locations. */
  locationCount?: number;
  /** Gyms / meal prep: regions or delivery areas served. */
  regions?: string[];
  /** Apps: supported platforms (iOS, Android, Web, ...). */
  platforms?: string[];
  /** Meal prep: delivery cadence. */
  deliveryDays?: string[];
  notes?: string;
}

// ---------------------------------------------------------------------------
// Metrics — macros (meal prep) or product stats (apps).
// ---------------------------------------------------------------------------

export interface Metric {
  label: string;
  value: string;
}

export type Metrics = Metric[];

// ---------------------------------------------------------------------------
// Comparison output (also produced by the AI engine — see src/lib/ai/types.ts)
// ---------------------------------------------------------------------------

export type ComparisonRowCategory =
  | "pricing"
  | "features"
  | "coverage"
  | "other";

export interface ComparisonRow {
  /** The thing being compared, e.g. "Monthly price (from)". */
  feature: string;
  /** Value for brand A, already formatted for display. */
  brandA: string;
  /** Value for brand B, already formatted for display. */
  brandB: string;
  category: ComparisonRowCategory;
}

/**
 * The full generated body of a comparison (everything except the relational
 * ids). This is what the AI engine returns and what the fallback builder
 * produces, so the rest of the app only has to handle one shape.
 */
export interface ComparisonContent {
  title: string;
  summary: string;
  verdict: string;
  prosA: string[];
  consA: string[];
  prosB: string[];
  consB: string[];
  comparisonTable: ComparisonRow[];
}
