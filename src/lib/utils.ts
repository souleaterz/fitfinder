import type { PricingInfo } from "./types";

/** Tiny classNames joiner — filters out falsy values. */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

const CURRENCY_SYMBOLS: Record<string, string> = {
  GBP: "£",
  USD: "$",
  EUR: "€",
};

export function currencySymbol(code: string): string {
  return CURRENCY_SYMBOLS[code] ?? `${code} `;
}

/**
 * Format a price amount for display.
 * Returns "Custom" when the amount is null (e.g. enterprise / quote-only plans).
 */
export function formatPrice(
  amount: number | null | undefined,
  currency = "GBP"
): string {
  if (amount === null || amount === undefined) return "Custom";
  if (amount === 0) return "Free";
  const symbol = currencySymbol(currency);
  // Avoid trailing ".00" but keep pence where they exist.
  const formatted =
    Number.isInteger(amount) ? amount.toString() : amount.toFixed(2);
  return `${symbol}${formatted}`;
}

/**
 * A short headline string for a brand's pricing, e.g. "£21.99 per month",
 * "From £4.99 per meal" or "Free". Used on cards and at the top of tables.
 */
export function formatPricingHeadline(pricing: PricingInfo): string {
  if (pricing.from === undefined) {
    if (pricing.hasFreeTier) return "Free tier available";
    return "See plans";
  }
  if (pricing.from === 0) return "Free";
  const price = formatPrice(pricing.from, pricing.currency);
  const unit = pricing.fromUnit ? ` ${pricing.fromUnit}` : "";
  return `From ${price}${unit}`;
}

/** Build a deterministic comparison slug from two brand slugs. */
export function comparisonSlug(
  a: { slug: string },
  b: { slug: string }
): string {
  return `${a.slug}-vs-${b.slug}`;
}

/** Turn arbitrary text into a URL-safe slug. */
export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Split a "{a}-vs-{b}" comparison slug back into its two brand slugs. */
export function parseComparisonSlug(
  slug: string
): { slugA: string; slugB: string } | null {
  const marker = "-vs-";
  const idx = slug.indexOf(marker);
  if (idx === -1) return null;
  const slugA = slug.slice(0, idx);
  const slugB = slug.slice(idx + marker.length);
  if (!slugA || !slugB) return null;
  return { slugA, slugB };
}
