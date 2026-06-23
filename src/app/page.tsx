import Link from "next/link";
import type { Metadata } from "next";
import { Hero } from "@/components/Hero";
import { Container } from "@/components/Container";
import { ComparisonCard } from "@/components/ComparisonCard";
import { BrandCard } from "@/components/BrandCard";
import { AdSlot } from "@/components/AdSlot";
import { HomeSearch } from "@/components/HomeSearch";
import { getAllBrands, getComparisons } from "@/lib/data";
import { getAllPosts } from "@/data/blog";
import {
  BRAND_TYPE_LABELS,
  BRAND_TYPE_PATH,
  type BrandType,
} from "@/lib/types";
import type { BrandView } from "@/lib/brand";
import { buildMetadata, SITE_TAGLINE } from "@/lib/seo";

// Reads from the database at request time — render dynamically (SSR).
export const dynamic = "force-dynamic";

export const metadata: Metadata = buildMetadata({
  title: SITE_TAGLINE,
  description:
    "Compare UK gym memberships, meal prep services and fitness apps side by side. See prices, features and the real differences at a glance.",
  path: "/",
});

export default async function HomePage() {
  const [popular, gyms, meals, apps, posts] = await Promise.all([
    getComparisons({ limit: 6 }),
    getAllBrands("gym"),
    getAllBrands("meal_prep"),
    getAllBrands("app"),
    Promise.resolve(getAllPosts().slice(0, 3)),
  ]);

  const allBrands = [...gyms, ...meals, ...apps];

  return (
    <>
      <Hero />

      <Container className="py-12">
        <HomeSearch brands={allBrands} />
      </Container>

      {popular.length > 0 && (
        <Container className="py-12">
          <SectionHeading
            title="Popular comparisons"
            subtitle="Straight head-to-heads on the questions people ask most."
          />
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {popular.map((item) => (
              <ComparisonCard key={item.slug} item={item} />
            ))}
          </div>
        </Container>
      )}

      <Container>
        <AdSlot slot="home-mid" />
      </Container>

      <div className="bg-slate-50">
        <Container className="space-y-12 py-12">
          <OverviewSection type="gym" brands={gyms} />
          <OverviewSection type="meal_prep" brands={meals} />
          <OverviewSection type="app" brands={apps} />
        </Container>
      </div>

      {posts.length > 0 && (
        <Container className="py-12">
          <SectionHeading
            title="Guides"
            subtitle="Practical, jargon-free advice to help you choose."
          />
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {posts.map((post) => (
              <Link
                key={post.slug}
                href={`/blog/${post.slug}`}
                className="group rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-brand-300"
              >
                <div className="text-xs font-medium text-ink-subtle">
                  {post.readingTime}
                </div>
                <h3 className="mt-2 text-base font-bold text-ink group-hover:text-brand-700">
                  {post.title}
                </h3>
                <p className="mt-2 line-clamp-3 text-sm text-ink-muted">
                  {post.description}
                </p>
              </Link>
            ))}
          </div>
        </Container>
      )}

      <Container className="pb-12">
        <AdSlot slot="home-foot" />
      </Container>
    </>
  );
}

function SectionHeading({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <div>
      <h2 className="text-2xl font-bold tracking-tight text-ink">{title}</h2>
      {subtitle && <p className="mt-1 text-ink-muted">{subtitle}</p>}
    </div>
  );
}

/** A homepage row: a few brands from one category plus a "see all" link. */
function OverviewSection({
  type,
  brands,
}: {
  type: BrandType;
  brands: BrandView[];
}) {
  if (brands.length === 0) return null;
  return (
    <section>
      <div className="flex items-end justify-between gap-4">
        <h2 className="text-xl font-bold text-ink">{BRAND_TYPE_LABELS[type]}</h2>
        <Link
          href={`/${BRAND_TYPE_PATH[type]}`}
          className="text-sm font-semibold text-brand-700 hover:underline"
        >
          See all {BRAND_TYPE_LABELS[type].toLowerCase()} →
        </Link>
      </div>
      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {brands.slice(0, 3).map((brand) => (
          <BrandCard key={brand.id} brand={brand} />
        ))}
      </div>
    </section>
  );
}
