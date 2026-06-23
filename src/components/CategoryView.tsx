import Link from "next/link";
import { Container } from "./Container";
import { CategoryNav } from "./CategoryNav";
import { BrandCard } from "./BrandCard";
import { ComparisonCard } from "./ComparisonCard";
import { AdSlot } from "./AdSlot";
import { getAllBrands, getComparisons } from "@/lib/data";
import { BRAND_TYPE_LABELS, type BrandType } from "@/lib/types";

/** Per-category intro copy. */
const INTRO: Record<BrandType, string> = {
  gym: "Compare the UK's major gym chains on price, contract terms, 24/7 access and what's included.",
  meal_prep:
    "Compare UK meal prep and recipe-box services on price per meal, protein, delivery and flexibility.",
  app: "Compare the leading fitness apps on price, tracking, workout plans and platform support.",
};

/**
 * Shared category page body. Renders the popular comparisons for a category
 * followed by every brand in it. Used by /gyms, /meal-prep and /apps.
 */
export async function CategoryView({ type }: { type: BrandType }) {
  const [brands, comparisons] = await Promise.all([
    getAllBrands(type),
    getComparisons({ type, limit: 6 }),
  ]);

  const label = BRAND_TYPE_LABELS[type];

  return (
    <>
      <section className="border-b border-slate-200 bg-slate-50">
        <Container className="py-10">
          <CategoryNav active={type} />
          <h1 className="mt-6 text-3xl font-extrabold tracking-tight text-ink">
            Compare UK {label}
          </h1>
          <p className="mt-3 max-w-2xl text-ink-muted">{INTRO[type]}</p>
        </Container>
      </section>

      {comparisons.length > 0 && (
        <Container className="py-10">
          <h2 className="text-xl font-bold text-ink">Popular comparisons</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {comparisons.map((item) => (
              <ComparisonCard key={item.slug} item={item} />
            ))}
          </div>
        </Container>
      )}

      <Container>
        <AdSlot slot="category-mid" />
      </Container>

      <Container className="pb-14 pt-2">
        <h2 className="text-xl font-bold text-ink">All {label.toLowerCase()}</h2>
        {brands.length === 0 ? (
          <p className="mt-4 text-ink-muted">
            No {label.toLowerCase()} have been added yet.
          </p>
        ) : (
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {brands.map((brand) => (
              <BrandCard key={brand.id} brand={brand} />
            ))}
          </div>
        )}

        <p className="mt-8 text-sm text-ink-muted">
          Looking for a specific head-to-head?{" "}
          <Link href="/" className="font-medium text-brand-700 hover:underline">
            Browse all comparisons
          </Link>
          .
        </p>
      </Container>

      <Container className="pb-14">
        <AdSlot slot="category-foot" />
      </Container>
    </>
  );
}
