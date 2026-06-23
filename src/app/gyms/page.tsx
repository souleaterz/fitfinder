import type { Metadata } from "next";
import { CategoryView } from "@/components/CategoryView";
import { buildMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildMetadata({
  title: "Compare UK Gyms — Memberships, Prices & Features",
  description:
    "Compare UK gym chains like PureGym, The Gym Group, JD Gyms and Anytime Fitness on price, contract terms, 24/7 access and what's included.",
  path: "/gyms",
});

export default function GymsPage() {
  return <CategoryView type="gym" />;
}
