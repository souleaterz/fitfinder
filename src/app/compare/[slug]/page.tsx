import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Container } from "@/components/Container";
import { BrandLogo } from "@/components/BrandLogo";
import { ProsConsCard } from "@/components/ProsCons";
import { ComparisonTable } from "@/components/ComparisonTable";
import { AdSlot } from "@/components/AdSlot";
import {
  getOrCreateComparison,
  resolveComparisonSlug,
} from "@/lib/comparison/service";
import { comparisonRowToContent } from "@/lib/data";
import type { BrandView } from "@/lib/brand";
import {
  BRAND_TYPE_PATH,
  type BrandType,
} from "@/lib/types";
import { absoluteUrl, buildMetadata } from "@/lib/seo";
import { formatPricingHeadline } from "@/lib/utils";

// Comparison pages are server-rendered (and may generate content on first view).
export const dynamic = "force-dynamic";

/** Title-friendly singular category label, e.g. "Gym", "Meal Prep". */
const CATEGORY_TITLE: Record<BrandType, string> = {
  gym: "Gym",
  meal_prep: "Meal Prep",
  app: "Fitness App",
};

// Cache the slug resolution so generateMetadata and the page don't both hit the
// DB for the same lookup within one request.
const resolve = cache((slug: string) => resolveComparisonSlug(slug));

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const resolved = await resolve(params.slug);
  if (!resolved) {
    return { title: "Comparison not found", robots: { index: false } };
  }
  const { a, b, type, canonicalSlug } = resolved;
  const title = `${a.name} vs ${b.name} – UK ${CATEGORY_TITLE[type]} Comparison`;
  const description = `Compare ${a.name} and ${b.name} side by side: prices, features and the real differences. An honest UK ${CATEGORY_TITLE[type].toLowerCase()} comparison from FitFinder.`;

  return buildMetadata({
    title,
    description,
    path: `/compare/${canonicalSlug}`,
    type: "article",
  });
}

export default async function ComparePage({
  params,
}: {
  params: { slug: string };
}) {
  const resolved = await resolve(params.slug);
  if (!resolved) notFound();

  const { a, b, type, canonicalSlug } = resolved;

  // Enforce a single canonical URL per pair (good for SEO; avoids duplicates).
  if (canonicalSlug !== params.slug) {
    redirect(`/compare/${canonicalSlug}`);
  }

  // Generate-on-first-view: builds (and stores) the comparison if it's new.
  const comparison = await getOrCreateComparison(a, b, type);
  const content = comparisonRowToContent(comparison);

  const updated = new Date(comparison.lastGeneratedAt).toLocaleDateString(
    "en-GB",
    { day: "numeric", month: "long", year: "numeric" }
  );

  // BreadcrumbList structured data for richer search results.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
      {
        "@type": "ListItem",
        position: 2,
        name: CATEGORY_TITLE[type],
        item: absoluteUrl(`/${BRAND_TYPE_PATH[type]}`),
      },
      {
        "@type": "ListItem",
        position: 3,
        name: `${a.name} vs ${b.name}`,
        item: absoluteUrl(`/compare/${canonicalSlug}`),
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <Container className="py-8">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="text-sm text-ink-subtle">
          <Link href="/" className="hover:text-brand-700">
            Home
          </Link>
          <span className="mx-2">/</span>
          <Link
            href={`/${BRAND_TYPE_PATH[type]}`}
            className="hover:text-brand-700"
          >
            {CATEGORY_TITLE[type]}
          </Link>
          <span className="mx-2">/</span>
          <span className="text-ink-muted">
            {a.name} vs {b.name}
          </span>
        </nav>

        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
          {a.name} vs {b.name}
        </h1>
        <p className="mt-2 text-ink-muted">
          UK {CATEGORY_TITLE[type].toLowerCase()} comparison
        </p>

        {/* At-a-glance brand headers */}
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <BrandGlance brand={a} />
          <BrandGlance brand={b} />
        </div>

        {/* Summary */}
        <section className="mt-8 max-w-3xl">
          <h2 className="sr-only">Summary</h2>
          <p className="text-lg leading-relaxed text-ink">{content.summary}</p>
        </section>

        {/* Verdict */}
        <section className="mt-6 rounded-xl border border-brand-200 bg-brand-50/60 p-5">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-brand-700">
            Our take
          </h2>
          <p className="mt-2 text-ink">{content.verdict}</p>
        </section>

        <AdSlot slot="compare-incontent" />

        {/* Pros & cons */}
        <section className="mt-10">
          <h2 className="text-xl font-bold text-ink">Pros &amp; cons</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <ProsConsCard name={a.name} pros={content.prosA} cons={content.consA} />
            <ProsConsCard name={b.name} pros={content.prosB} cons={content.consB} />
          </div>
        </section>

        {/* Comparison table */}
        <section className="mt-10">
          <h2 className="text-xl font-bold text-ink">Side-by-side comparison</h2>
          <div className="mt-4">
            <ComparisonTable
              rows={content.comparisonTable}
              brandAName={a.name}
              brandBName={b.name}
            />
          </div>
        </section>

        <AdSlot slot="compare-foot" />

        {/* CTAs */}
        <section className="mt-10 grid gap-4 sm:grid-cols-2">
          <VisitCta brand={a} />
          <VisitCta brand={b} />
        </section>

        {/* Transparency note */}
        <p className="mt-8 text-xs text-ink-subtle">
          Last updated {updated}. Comparisons are based on the data shown and are
          reviewed periodically — always confirm current prices and terms on the
          provider&apos;s website before signing up.
        </p>
      </Container>
    </>
  );
}

/** Compact brand header with pricing and an outbound link. */
function BrandGlance({ brand }: { brand: BrandView }) {
  const visitUrl = brand.affiliateLink ?? brand.websiteUrl ?? undefined;
  return (
    <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-4">
      <BrandLogo name={brand.name} logoUrl={brand.logoUrl} size={56} />
      <div className="min-w-0">
        <div className="truncate text-lg font-bold text-ink">{brand.name}</div>
        <div className="text-sm text-ink-muted">
          {formatPricingHeadline(brand.pricingInfo)}
        </div>
      </div>
      {visitUrl && (
        <a
          href={visitUrl}
          target="_blank"
          rel="nofollow sponsored noopener"
          className="btn-secondary ml-auto px-3 py-2 text-xs"
        >
          Visit
        </a>
      )}
    </div>
  );
}

/** Larger call-to-action card for the bottom of the page. */
function VisitCta({ brand }: { brand: BrandView }) {
  const visitUrl = brand.affiliateLink ?? brand.websiteUrl ?? undefined;
  if (!visitUrl) return null;
  return (
    <a
      href={visitUrl}
      target="_blank"
      rel="nofollow sponsored noopener"
      className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-brand-300"
    >
      <span className="font-semibold text-ink">Visit {brand.name}</span>
      <span className="font-semibold text-brand-700">→</span>
    </a>
  );
}
