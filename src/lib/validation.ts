import { z } from "zod";

/**
 * Zod schemas for validating untrusted input (admin brand editor, API bodies).
 * These mirror the shapes in `types.ts`. Validating here means the JSON columns
 * in the database are always well-formed, which lets the rest of the app cast
 * them with confidence.
 */

const pricingUnit = z.enum([
  "per month",
  "per week",
  "per meal",
  "per year",
  "one-off",
]);

const pricingPlanSchema = z.object({
  name: z.string().min(1),
  price: z.number().nonnegative().nullable(),
  unit: pricingUnit,
  notes: z.string().optional(),
});

const pricingInfoSchema = z.object({
  currency: z.string().min(1),
  from: z.number().nonnegative().optional(),
  fromUnit: pricingUnit.optional(),
  freeTrialDays: z.number().int().positive().optional(),
  hasFreeTier: z.boolean().optional(),
  plans: z.array(pricingPlanSchema),
});

const featureItemSchema = z.object({
  label: z.string().min(1),
  value: z.union([z.string(), z.boolean()]),
});

const coverageSchema = z.object({
  summary: z.string().min(1),
  locationCount: z.number().int().nonnegative().optional(),
  regions: z.array(z.string()).optional(),
  platforms: z.array(z.string()).optional(),
  deliveryDays: z.array(z.string()).optional(),
  notes: z.string().optional(),
});

const metricSchema = z.object({
  label: z.string().min(1),
  value: z.string().min(1),
});

export const brandTypeSchema = z.enum(["gym", "meal_prep", "app"]);

/** Full brand payload accepted by the admin create/update endpoints. */
export const brandInputSchema = z.object({
  name: z.string().min(1),
  type: brandTypeSchema,
  slug: z
    .string()
    .min(1)
    .regex(/^[a-z0-9-]+$/, "Slug may only contain lowercase letters, numbers and hyphens."),
  websiteUrl: z.string().url().nullish(),
  logoUrl: z.string().url().nullish(),
  description: z.string().min(1),
  pricingInfo: pricingInfoSchema,
  features: z.array(featureItemSchema),
  coverage: coverageSchema,
  metrics: z.array(metricSchema).nullish(),
  affiliateLink: z.string().url().nullish(),
});

export type BrandInput = z.infer<typeof brandInputSchema>;

/** Body for POST /api/comparisons/generate. */
export const generateComparisonSchema = z.object({
  brandASlug: z.string().min(1),
  brandBSlug: z.string().min(1),
  // Optional — if supplied it must match the brands' shared type.
  type: brandTypeSchema.optional(),
});
