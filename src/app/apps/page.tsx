import type { Metadata } from "next";
import { CategoryView } from "@/components/CategoryView";
import { buildMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildMetadata({
  title: "Compare Fitness Apps — Features & Pricing",
  description:
    "Compare fitness apps like MyFitnessPal, Fitbod, Strong and Strava on price, calorie tracking, workout plans and platform support.",
  path: "/apps",
});

export default function AppsPage() {
  return <CategoryView type="app" />;
}
