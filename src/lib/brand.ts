import type { Brand } from "@prisma/client";
import type {
  BrandType,
  Coverage,
  Features,
  Metrics,
  PricingInfo,
} from "./types";

/**
 * A brand with its JSON columns parsed into the typed shapes from `types.ts`.
 *
 * Prisma types JSON columns as the loose `Prisma.JsonValue`. Rather than cast at
 * every call site, we normalise a raw row into a `BrandView` once and pass that
 * around. Components, the AI engine and the fallback builder all consume this.
 */
export interface BrandView {
  id: string;
  name: string;
  type: BrandType;
  slug: string;
  websiteUrl: string | null;
  logoUrl: string | null;
  description: string;
  pricingInfo: PricingInfo;
  features: Features;
  coverage: Coverage;
  metrics: Metrics | null;
  affiliateLink: string | null;
}

/**
 * Convert a raw Prisma `Brand` row into a typed `BrandView`.
 *
 * The casts are safe because everything that writes brands (the seed script and
 * the admin API) validates the JSON against the same shapes first.
 */
export function toBrandView(brand: Brand): BrandView {
  return {
    id: brand.id,
    name: brand.name,
    type: brand.type as BrandType,
    slug: brand.slug,
    websiteUrl: brand.websiteUrl,
    logoUrl: brand.logoUrl,
    description: brand.description,
    // JSON columns are stored as serialised strings (SQLite has no JSON type).
    pricingInfo: JSON.parse(brand.pricingInfo) as PricingInfo,
    features: JSON.parse(brand.features) as Features,
    coverage: JSON.parse(brand.coverage) as Coverage,
    metrics: brand.metrics ? (JSON.parse(brand.metrics) as Metrics) : null,
    affiliateLink: brand.affiliateLink,
  };
}
