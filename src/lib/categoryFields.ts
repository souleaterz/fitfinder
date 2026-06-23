import type { BrandType } from "./types";

/**
 * The standard feature labels for each category.
 *
 * Comparison tables only line up when brands in a category share the same
 * feature labels. The brand form seeds new brands with these so you just set the
 * values, and every brand in a category compares row-for-row.
 */
export const STANDARD_FEATURE_LABELS: Record<BrandType, string[]> = {
  gym: [
    "24/7 access",
    "Free weights",
    "Classes included",
    "Swimming pool",
    "Personal training",
    "App workouts",
    "No contract",
    "Multi-gym access",
  ],
  meal_prep: [
    "Pre-cooked meals",
    "Recipe boxes",
    "High-protein range",
    "Vegan options",
    "Choose your meals",
    "Subscription required",
    "Free delivery",
    "Calorie & macro info",
  ],
  app: [
    "Free version",
    "Calorie tracking",
    "Workout logging",
    "Workout plans",
    "Barcode scanner",
    "Wearable sync",
    "Exercise library",
    "Community / social",
  ],
};
