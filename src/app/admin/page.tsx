import Link from "next/link";
import { Container } from "@/components/Container";
import { BrandRowActions } from "@/components/admin/BrandRowActions";
import { GenerateComparisonForm } from "@/components/admin/GenerateComparisonForm";
import {
  CoverageMatrix,
  type CoverageGroup,
} from "@/components/admin/CoverageMatrix";
import { getAllBrands, getComparisons } from "@/lib/data";
import { BRAND_TYPE_LABELS, type BrandType } from "@/lib/types";
import { formatPricingHeadline } from "@/lib/utils";
import { isAIConfigured } from "@/lib/ai/client";
import {
  checkAffiliateStatuses,
  affiliateStatusLabel,
  type AffiliateStatus,
} from "@/lib/affiliate";

export const dynamic = "force-dynamic";

const CATEGORY_ORDER: BrandType[] = ["gym", "meal_prep", "app"];

export default async function AdminDashboard() {
  const [brands, comparisons] = await Promise.all([
    getAllBrands(),
    getComparisons(),
  ]);

  // Check affiliate links (set + reachable) in parallel.
  const affiliateStatuses = await checkAffiliateStatuses(
    brands.map((b) => ({ id: b.id, affiliateLink: b.affiliateLink }))
  );

  const aiReady = isAIConfigured();

  // Which unordered brand pairs already have a comparison.
  const existingPairs = new Set(
    comparisons.map((c) => [c.brandA.slug, c.brandB.slug].sort().join("|"))
  );

  // For each category, work out every pair and which are still missing.
  const coverageGroups: CoverageGroup[] = CATEGORY_ORDER.map((type) => {
    const list = brands.filter((b) => b.type === type);
    const missing: CoverageGroup["missing"] = [];
    let total = 0;
    for (let i = 0; i < list.length; i++) {
      for (let j = i + 1; j < list.length; j++) {
        total++;
        const [a, b] =
          list[i].slug < list[j].slug ? [list[i], list[j]] : [list[j], list[i]];
        const key = [a.slug, b.slug].sort().join("|");
        if (!existingPairs.has(key)) {
          missing.push({
            aSlug: a.slug,
            aName: a.name,
            bSlug: b.slug,
            bName: b.name,
          });
        }
      }
    }
    return {
      type,
      totalPairs: total,
      comparedCount: total - missing.length,
      missing,
    };
  });

  return (
    <Container className="space-y-12 py-10">
      {/* Brands */}
      <section>
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-ink">Brands ({brands.length})</h1>
          <Link href="/admin/brands/new" className="btn-primary">
            New brand
          </Link>
        </div>

        <div className="mt-5 overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full min-w-[42rem] text-sm">
            <thead className="bg-slate-50 text-left">
              <tr>
                <th className="px-4 py-3 font-semibold">Name</th>
                <th className="px-4 py-3 font-semibold">Category</th>
                <th className="px-4 py-3 font-semibold">Pricing</th>
                <th className="px-4 py-3 font-semibold">Slug</th>
                <th className="px-4 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {brands.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-ink-muted">
                    No brands yet. Run <code>npm run db:seed</code> or add one.
                  </td>
                </tr>
              ) : (
                brands.map((brand) => (
                  <tr key={brand.id} className="border-t border-slate-100">
                    <td className="px-4 py-3 font-medium text-ink">
                      <span className="inline-flex items-center gap-2">
                        <AffiliateBadge
                          status={affiliateStatuses.get(brand.id)}
                        />
                        {brand.name}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-ink-muted">
                      {BRAND_TYPE_LABELS[brand.type]}
                    </td>
                    <td className="px-4 py-3 text-ink-muted">
                      {formatPricingHeadline(brand.pricingInfo)}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-ink-subtle">
                      {brand.slug}
                    </td>
                    <td className="px-4 py-3">
                      <BrandRowActions id={brand.id} name={brand.name} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-xs text-ink-subtle">
          <span className="font-semibold text-green-600">✓</span> affiliate link
          set &amp; reachable ·{" "}
          <span className="font-semibold text-red-600">✗</span> missing or
          unreachable (hover for details)
        </p>
      </section>

      {/* Comparison coverage */}
      <section>
        <h2 className="text-xl font-bold text-ink">Comparison coverage</h2>
        <p className="mt-1 text-sm text-ink-muted">
          Every pair of brands in a category that still needs a comparison.{" "}
          {aiReady ? (
            <span className="text-brand-700">
              Generating uses Haiku — well under 1p each.
            </span>
          ) : (
            <span className="text-amber-700">
              No <code>ANTHROPIC_API_KEY</code> set — generation uses the free
              data-only fallback.
            </span>
          )}
        </p>
        <div className="mt-5">
          <CoverageMatrix groups={coverageGroups} />
        </div>
      </section>

      {/* Manual generate / refresh */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-xl font-bold text-ink">
          Generate or refresh a comparison
        </h2>
        <p className="mt-1 text-sm text-ink-muted">
          Pick any two brands in the same category — handy for refreshing a
          comparison after editing a brand&apos;s data.
        </p>
        <div className="mt-5">
          <GenerateComparisonForm
            brands={brands.map((b) => ({
              slug: b.slug,
              name: b.name,
              type: b.type,
            }))}
          />
        </div>
      </section>

      {/* Existing comparisons */}
      <section>
        <h2 className="text-xl font-bold text-ink">
          Comparisons ({comparisons.length})
        </h2>
        {comparisons.length === 0 ? (
          <p className="mt-3 text-ink-muted">No comparisons generated yet.</p>
        ) : (
          <ul className="mt-4 divide-y divide-slate-100 rounded-xl border border-slate-200">
            {comparisons.map((c) => (
              <li
                key={c.slug}
                className="flex items-center justify-between gap-4 px-4 py-3"
              >
                <div className="min-w-0">
                  <div className="truncate font-medium text-ink">
                    {c.brandA.name} vs {c.brandB.name}
                  </div>
                  <div className="text-xs text-ink-subtle">
                    {BRAND_TYPE_LABELS[c.type]} · source: {c.source}
                  </div>
                </div>
                <Link
                  href={`/compare/${c.slug}`}
                  className="shrink-0 text-sm font-medium text-brand-700 hover:underline"
                >
                  View →
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </Container>
  );
}

function AffiliateBadge({ status }: { status?: AffiliateStatus }) {
  const ok = status === "ok";
  const label = affiliateStatusLabel(status);
  return (
    <span
      title={label}
      aria-label={label}
      className={ok ? "text-green-600" : "text-red-600"}
    >
      {ok ? "✓" : "✗"}
    </span>
  );
}
