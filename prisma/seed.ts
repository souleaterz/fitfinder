/**
 * Seed data for FitFinder.
 *
 * NOTE: prices, location counts and features below are *illustrative* and based
 * on publicly advertised information at the time of writing. They are here to
 * demonstrate the data model and UI — verify and update against each provider
 * before relying on them in production.
 *
 * Run with:  npm run db:seed   (defined in package.json -> tsx prisma/seed.ts)
 *
 * Comparisons are built with the offline fallback engine so seeding never needs
 * an API key. Regenerate richer AI versions later from the admin tools.
 */

import { PrismaClient, type Brand } from "@prisma/client";
import type {
  BrandType,
  Coverage,
  Features,
  Metrics,
  PricingInfo,
} from "../src/lib/types";
import { toBrandView } from "../src/lib/brand";
import { buildFallbackComparison } from "../src/lib/comparison/fallback";
import { comparisonSlug } from "../src/lib/utils";

const prisma = new PrismaClient();

/** Serialise a value to a JSON string for SQLite storage. */
const json = (value: unknown): string => JSON.stringify(value);

interface BrandSeed {
  name: string;
  type: BrandType;
  slug: string;
  websiteUrl: string;
  description: string;
  pricingInfo: PricingInfo;
  features: Features;
  coverage: Coverage;
  metrics: Metrics | null;
  affiliateLink: string | null;
}

// ---------------------------------------------------------------------------
// Gyms
// ---------------------------------------------------------------------------

const gyms: BrandSeed[] = [
  {
    name: "PureGym",
    type: "gym",
    slug: "puregym",
    websiteUrl: "https://www.puregym.com",
    description:
      "The UK's largest gym chain, offering low-cost, contract-free 24/7 access across hundreds of locations, with free classes at most sites.",
    pricingInfo: {
      currency: "GBP",
      from: 21.99,
      fromUnit: "per month",
      hasFreeTier: false,
      plans: [
        { name: "Core", price: 21.99, unit: "per month", notes: "Single home gym, no contract" },
        { name: "Plus", price: 28.99, unit: "per month", notes: "Multi-gym access + member rewards" },
      ],
    },
    features: [
      { label: "24/7 access", value: true },
      { label: "Free weights", value: true },
      { label: "Classes included", value: true },
      { label: "Swimming pool", value: false },
      { label: "Personal training", value: "Available (extra cost)" },
      { label: "App workouts", value: true },
      { label: "No contract", value: true },
      { label: "Multi-gym access", value: "On Plus plan" },
    ],
    coverage: {
      summary: "Nationwide UK coverage",
      locationCount: 400,
      regions: ["England", "Scotland", "Wales"],
    },
    metrics: null,
    affiliateLink: "https://www.puregym.com",
  },
  {
    name: "The Gym Group",
    type: "gym",
    slug: "the-gym-group",
    websiteUrl: "https://www.thegymgroup.com",
    description:
      "A budget-friendly, contract-free chain with 24/7 access and free fitness classes, popular for its simple single-gym memberships.",
    pricingInfo: {
      currency: "GBP",
      from: 20.99,
      fromUnit: "per month",
      hasFreeTier: false,
      plans: [
        { name: "Standard", price: 20.99, unit: "per month", notes: "One home gym, no contract" },
        { name: "Multiple", price: 29.99, unit: "per month", notes: "Access to all gyms" },
      ],
    },
    features: [
      { label: "24/7 access", value: true },
      { label: "Free weights", value: true },
      { label: "Classes included", value: true },
      { label: "Swimming pool", value: false },
      { label: "Personal training", value: "Available (extra cost)" },
      { label: "App workouts", value: true },
      { label: "No contract", value: true },
      { label: "Multi-gym access", value: "On Multiple plan" },
    ],
    coverage: {
      summary: "Nationwide UK coverage",
      locationCount: 230,
      regions: ["England", "Scotland", "Wales"],
    },
    metrics: null,
    affiliateLink: "https://www.thegymgroup.com",
  },
  {
    name: "JD Gyms",
    type: "gym",
    slug: "jd-gyms",
    websiteUrl: "https://www.jdgyms.co.uk",
    description:
      "A growing low-cost chain from the JD Sports group, with 24/7 access, free classes and large free-weight areas at most clubs.",
    pricingInfo: {
      currency: "GBP",
      from: 19.99,
      fromUnit: "per month",
      hasFreeTier: false,
      plans: [
        { name: "Standard", price: 19.99, unit: "per month", notes: "Single gym, no contract" },
        { name: "Multi-Club", price: 26.99, unit: "per month", notes: "Access to all JD Gyms" },
      ],
    },
    features: [
      { label: "24/7 access", value: "Most locations" },
      { label: "Free weights", value: true },
      { label: "Classes included", value: true },
      { label: "Swimming pool", value: false },
      { label: "Personal training", value: "Available (extra cost)" },
      { label: "App workouts", value: true },
      { label: "No contract", value: true },
      { label: "Multi-gym access", value: "On Multi-Club plan" },
    ],
    coverage: {
      summary: "UK-wide, expanding network",
      locationCount: 90,
      regions: ["England", "Scotland", "Wales"],
    },
    metrics: null,
    affiliateLink: "https://www.jdgyms.co.uk",
  },
  {
    name: "Anytime Fitness",
    type: "gym",
    slug: "anytime-fitness",
    websiteUrl: "https://www.anytimefitness.co.uk",
    description:
      "A franchise chain known for genuine 24/7 access and worldwide gym entry, typically on a 12-month membership at a higher price point.",
    pricingInfo: {
      currency: "GBP",
      from: 34.99,
      fromUnit: "per month",
      hasFreeTier: false,
      plans: [
        { name: "Standard", price: 34.99, unit: "per month", notes: "12-month term, price varies by club" },
      ],
    },
    features: [
      { label: "24/7 access", value: true },
      { label: "Free weights", value: true },
      { label: "Classes included", value: "Limited / club-dependent" },
      { label: "Swimming pool", value: false },
      { label: "Personal training", value: "Available (extra cost)" },
      { label: "App workouts", value: true },
      { label: "No contract", value: false },
      { label: "Multi-gym access", value: "Worldwide club access" },
    ],
    coverage: {
      summary: "UK-wide plus global access",
      locationCount: 180,
      regions: ["England", "Scotland", "Wales", "Northern Ireland"],
      notes: "Membership includes access to clubs worldwide.",
    },
    metrics: null,
    affiliateLink: "https://www.anytimefitness.co.uk",
  },
];

// ---------------------------------------------------------------------------
// Meal prep
// ---------------------------------------------------------------------------

const mealPrep: BrandSeed[] = [
  {
    name: "MuscleFood",
    type: "meal_prep",
    slug: "musclefood",
    websiteUrl: "https://www.musclefood.com",
    description:
      "A UK fitness-food retailer offering high-protein ready meals, lean meat boxes and a 'Goodlife' prepared-meal range, with flexible one-off or subscription ordering.",
    pricingInfo: {
      currency: "GBP",
      from: 4.99,
      fromUnit: "per meal",
      hasFreeTier: false,
      plans: [
        { name: "Ready meals", price: 4.99, unit: "per meal", notes: "Buy individual prepared meals" },
        { name: "Hamper / box", price: null, unit: "one-off", notes: "Custom meat & food boxes" },
      ],
    },
    features: [
      { label: "Pre-cooked meals", value: true },
      { label: "Recipe boxes", value: false },
      { label: "High-protein range", value: true },
      { label: "Vegan options", value: "Some" },
      { label: "Choose your meals", value: true },
      { label: "Subscription required", value: false },
      { label: "Free delivery", value: "Over order threshold" },
      { label: "Calorie & macro info", value: true },
    ],
    coverage: {
      summary: "UK-wide delivery",
      regions: ["UK mainland"],
      deliveryDays: ["Mon", "Tue", "Wed", "Thu", "Fri"],
    },
    metrics: [
      { label: "Protein per meal (typical)", value: "30–45g" },
      { label: "Calories per meal (typical)", value: "350–550 kcal" },
      { label: "Meal range", value: "Ready meals + raw protein" },
    ],
    affiliateLink: "https://www.musclefood.com",
  },
  {
    name: "Lions Prep",
    type: "meal_prep",
    slug: "lions-prep",
    websiteUrl: "https://www.lionsprep.com",
    description:
      "A dedicated fresh meal-prep service delivering chef-cooked, macro-counted meals nationwide, aimed at people training for body-composition goals.",
    pricingInfo: {
      currency: "GBP",
      from: 4.99,
      fromUnit: "per meal",
      hasFreeTier: false,
      plans: [
        { name: "Flexi order", price: 5.99, unit: "per meal", notes: "Pick individual meals" },
        { name: "Subscription", price: 4.99, unit: "per meal", notes: "Cheaper per-meal on a weekly plan" },
      ],
    },
    features: [
      { label: "Pre-cooked meals", value: true },
      { label: "Recipe boxes", value: false },
      { label: "High-protein range", value: true },
      { label: "Vegan options", value: true },
      { label: "Choose your meals", value: true },
      { label: "Subscription required", value: false },
      { label: "Free delivery", value: "Over order threshold" },
      { label: "Calorie & macro info", value: true },
    ],
    coverage: {
      summary: "UK-wide next-day delivery",
      regions: ["UK mainland"],
      deliveryDays: ["Tue", "Wed", "Thu", "Fri", "Sat"],
    },
    metrics: [
      { label: "Protein per meal (typical)", value: "35–50g" },
      { label: "Calories per meal (typical)", value: "400–650 kcal" },
      { label: "Meal range", value: "Fresh, fully cooked meals" },
    ],
    affiliateLink: "https://www.lionsprep.com",
  },
  {
    name: "HelloFresh",
    type: "meal_prep",
    slug: "hellofresh",
    websiteUrl: "https://www.hellofresh.co.uk",
    description:
      "The UK's best-known recipe-box service: weekly deliveries of pre-portioned ingredients and recipe cards you cook yourself, with calorie-conscious options.",
    pricingInfo: {
      currency: "GBP",
      from: 3.5,
      fromUnit: "per meal",
      hasFreeTier: false,
      plans: [
        { name: "3 meals / 2 people", price: 4.99, unit: "per meal", notes: "Per serving, before intro offer" },
        { name: "5 meals / 4 people", price: 3.5, unit: "per meal", notes: "Cheapest per-serving on larger boxes" },
      ],
    },
    features: [
      { label: "Pre-cooked meals", value: false },
      { label: "Recipe boxes", value: true },
      { label: "High-protein range", value: "Some recipes" },
      { label: "Vegan options", value: true },
      { label: "Choose your meals", value: true },
      { label: "Subscription required", value: true },
      { label: "Free delivery", value: true },
      { label: "Calorie & macro info", value: true },
    ],
    coverage: {
      summary: "UK-wide weekly delivery",
      regions: ["UK mainland"],
      deliveryDays: ["Flexible chosen day"],
    },
    metrics: [
      { label: "Protein per meal (typical)", value: "20–40g" },
      { label: "Calories per meal (typical)", value: "500–800 kcal" },
      { label: "Meal range", value: "Cook-from-scratch recipes" },
    ],
    affiliateLink: "https://www.hellofresh.co.uk",
  },
  {
    name: "Gousto",
    type: "meal_prep",
    slug: "gousto",
    websiteUrl: "https://www.gousto.co.uk",
    description:
      "A flexible UK recipe-box service with a large weekly menu and pre-portioned ingredients, letting you skip weeks freely with no fixed commitment.",
    pricingInfo: {
      currency: "GBP",
      from: 2.98,
      fromUnit: "per meal",
      hasFreeTier: false,
      plans: [
        { name: "2 meals / 2 people", price: 4.99, unit: "per meal", notes: "Per serving" },
        { name: "4 meals / 4 people", price: 2.98, unit: "per meal", notes: "Cheapest per-serving on larger boxes" },
      ],
    },
    features: [
      { label: "Pre-cooked meals", value: false },
      { label: "Recipe boxes", value: true },
      { label: "High-protein range", value: "Some recipes" },
      { label: "Vegan options", value: true },
      { label: "Choose your meals", value: true },
      { label: "Subscription required", value: true },
      { label: "Free delivery", value: true },
      { label: "Calorie & macro info", value: true },
    ],
    coverage: {
      summary: "UK-wide weekly delivery",
      regions: ["UK mainland"],
      deliveryDays: ["Flexible chosen day"],
    },
    metrics: [
      { label: "Protein per meal (typical)", value: "20–40g" },
      { label: "Calories per meal (typical)", value: "500–800 kcal" },
      { label: "Meal range", value: "Cook-from-scratch recipes" },
    ],
    affiliateLink: "https://www.gousto.co.uk",
  },
];

// ---------------------------------------------------------------------------
// Fitness apps
// ---------------------------------------------------------------------------

const apps: BrandSeed[] = [
  {
    name: "MyFitnessPal",
    type: "app",
    slug: "myfitnesspal",
    websiteUrl: "https://www.myfitnesspal.com",
    description:
      "A hugely popular calorie- and macro-tracking app with one of the largest food databases, a free tier and an optional Premium subscription.",
    pricingInfo: {
      currency: "GBP",
      from: 0,
      hasFreeTier: true,
      plans: [
        { name: "Free", price: 0, unit: "per month", notes: "Core calorie tracking" },
        { name: "Premium", price: 15.99, unit: "per month", notes: "Or around £79.99/year" },
      ],
    },
    features: [
      { label: "Free version", value: true },
      { label: "Calorie tracking", value: true },
      { label: "Workout logging", value: "Basic" },
      { label: "Workout plans", value: false },
      { label: "Barcode scanner", value: "Premium" },
      { label: "Wearable sync", value: true },
      { label: "Exercise library", value: "Limited" },
      { label: "Community / social", value: true },
    ],
    coverage: {
      summary: "iOS, Android & Web",
      platforms: ["iOS", "Android", "Web"],
    },
    metrics: [
      { label: "Primary use", value: "Nutrition & calorie tracking" },
      { label: "Food database", value: "Very large (millions of items)" },
    ],
    affiliateLink: "https://www.myfitnesspal.com",
  },
  {
    name: "Fitbod",
    type: "app",
    slug: "fitbod",
    websiteUrl: "https://www.fitbod.me",
    description:
      "A strength-training app that auto-generates workouts based on your goals, available equipment and recovery, with a large exercise library and video demos.",
    pricingInfo: {
      currency: "GBP",
      from: 9.99,
      fromUnit: "per month",
      hasFreeTier: true,
      plans: [
        { name: "Free trial", price: 0, unit: "per month", notes: "A few free workouts" },
        { name: "Subscription", price: 9.99, unit: "per month", notes: "Or around £79.99/year" },
      ],
    },
    features: [
      { label: "Free version", value: "Trial only" },
      { label: "Calorie tracking", value: false },
      { label: "Workout logging", value: true },
      { label: "Workout plans", value: true },
      { label: "Barcode scanner", value: false },
      { label: "Wearable sync", value: true },
      { label: "Exercise library", value: "Large with video" },
      { label: "Community / social", value: false },
    ],
    coverage: {
      summary: "iOS & Android",
      platforms: ["iOS", "Android"],
    },
    metrics: [
      { label: "Primary use", value: "Auto-generated strength workouts" },
      { label: "Exercise library", value: "900+ exercises with demos" },
    ],
    affiliateLink: "https://www.fitbod.me",
  },
  {
    name: "Strong",
    type: "app",
    slug: "strong",
    websiteUrl: "https://www.strong.app",
    description:
      "A clean, no-frills workout logger favoured by lifters for fast set tracking, custom routines and progress charts, with a generous free tier.",
    pricingInfo: {
      currency: "GBP",
      from: 0,
      hasFreeTier: true,
      plans: [
        { name: "Free", price: 0, unit: "per month", notes: "Up to 3 custom routines" },
        { name: "Pro", price: 4.99, unit: "per month", notes: "Or around £29.99/year" },
      ],
    },
    features: [
      { label: "Free version", value: true },
      { label: "Calorie tracking", value: false },
      { label: "Workout logging", value: true },
      { label: "Workout plans", value: "Templates" },
      { label: "Barcode scanner", value: false },
      { label: "Wearable sync", value: true },
      { label: "Exercise library", value: true },
      { label: "Community / social", value: false },
    ],
    coverage: {
      summary: "iOS & Android",
      platforms: ["iOS", "Android"],
    },
    metrics: [
      { label: "Primary use", value: "Workout logging for lifters" },
      { label: "Exercise library", value: "Built-in, customisable" },
    ],
    affiliateLink: "https://www.strong.app",
  },
  {
    name: "Strava",
    type: "app",
    slug: "strava",
    websiteUrl: "https://www.strava.com",
    description:
      "A leading activity tracker for runners and cyclists, combining GPS logging with a strong social feed, segments and optional training tools.",
    pricingInfo: {
      currency: "GBP",
      from: 0,
      hasFreeTier: true,
      plans: [
        { name: "Free", price: 0, unit: "per month", notes: "Core activity tracking" },
        { name: "Subscription", price: 8.99, unit: "per month", notes: "Or around £54.99/year" },
      ],
    },
    features: [
      { label: "Free version", value: true },
      { label: "Calorie tracking", value: "Estimated" },
      { label: "Workout logging", value: "Cardio focus" },
      { label: "Workout plans", value: "Training plans" },
      { label: "Barcode scanner", value: false },
      { label: "Wearable sync", value: true },
      { label: "Exercise library", value: false },
      { label: "Community / social", value: true },
    ],
    coverage: {
      summary: "iOS, Android & Web",
      platforms: ["iOS", "Android", "Web"],
    },
    metrics: [
      { label: "Primary use", value: "Running & cycling tracking" },
      { label: "Social features", value: "Feed, segments, clubs" },
    ],
    affiliateLink: "https://www.strava.com",
  },
];

const ALL_BRANDS = [...gyms, ...mealPrep, ...apps];

/** Brand-slug pairs to pre-build comparisons for (the "popular" set). */
const COMPARISON_PAIRS: [string, string][] = [
  ["puregym", "the-gym-group"],
  ["puregym", "jd-gyms"],
  ["jd-gyms", "anytime-fitness"],
  ["musclefood", "lions-prep"],
  ["hellofresh", "gousto"],
  ["myfitnesspal", "strong"],
  ["fitbod", "strong"],
];

async function main() {
  console.log("Seeding brands…");

  const bySlug = new Map<string, Brand>();
  for (const seed of ALL_BRANDS) {
    const brand = await prisma.brand.upsert({
      where: { slug: seed.slug },
      update: {
        name: seed.name,
        type: seed.type,
        websiteUrl: seed.websiteUrl,
        description: seed.description,
        pricingInfo: json(seed.pricingInfo),
        features: json(seed.features),
        coverage: json(seed.coverage),
        metrics: seed.metrics ? json(seed.metrics) : null,
        affiliateLink: seed.affiliateLink,
      },
      create: {
        name: seed.name,
        type: seed.type,
        slug: seed.slug,
        websiteUrl: seed.websiteUrl,
        description: seed.description,
        pricingInfo: json(seed.pricingInfo),
        features: json(seed.features),
        coverage: json(seed.coverage),
        metrics: seed.metrics ? json(seed.metrics) : null,
        affiliateLink: seed.affiliateLink,
      },
    });
    bySlug.set(seed.slug, brand);
  }
  console.log(`  ${bySlug.size} brands upserted.`);

  console.log("Seeding comparisons (offline fallback content)…");
  let count = 0;
  for (const [slugX, slugY] of COMPARISON_PAIRS) {
    const rowX = bySlug.get(slugX);
    const rowY = bySlug.get(slugY);
    if (!rowX || !rowY) {
      console.warn(`  Skipping ${slugX} vs ${slugY} — brand missing.`);
      continue;
    }

    // Canonical order = brand slugs sorted alphabetically (matches the app).
    const [a, b] = (
      rowX.slug <= rowY.slug ? [rowX, rowY] : [rowY, rowX]
    ).map(toBrandView);

    const content = buildFallbackComparison(a, b, a.type as BrandType);
    const slug = comparisonSlug(a, b);

    await prisma.comparison.upsert({
      where: { brandAId_brandBId: { brandAId: a.id, brandBId: b.id } },
      update: {
        type: a.type,
        slug,
        title: content.title,
        summary: content.summary,
        verdict: content.verdict,
        prosA: json(content.prosA),
        consA: json(content.consA),
        prosB: json(content.prosB),
        consB: json(content.consB),
        comparisonTable: json(content.comparisonTable),
        source: "fallback",
        lastGeneratedAt: new Date(),
      },
      create: {
        type: a.type,
        slug,
        brandAId: a.id,
        brandBId: b.id,
        title: content.title,
        summary: content.summary,
        verdict: content.verdict,
        prosA: json(content.prosA),
        consA: json(content.consA),
        prosB: json(content.prosB),
        consB: json(content.consB),
        comparisonTable: json(content.comparisonTable),
        source: "fallback",
      },
    });
    count += 1;
  }
  console.log(`  ${count} comparisons upserted.`);
  console.log("Done.");
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
