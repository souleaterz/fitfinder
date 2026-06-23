import type { Metadata } from "next";
import { CategoryView } from "@/components/CategoryView";
import { buildMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildMetadata({
  title: "Compare UK Meal Prep Services — Prices & Macros",
  description:
    "Compare UK meal prep and recipe-box services like MuscleFood, Lions Prep, HelloFresh and Gousto on price per meal, protein, delivery and flexibility.",
  path: "/meal-prep",
});

export default function MealPrepPage() {
  return <CategoryView type="meal_prep" />;
}
