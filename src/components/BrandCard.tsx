import type { BrandView } from "@/lib/brand";
import { BRAND_TYPE_LABELS } from "@/lib/types";
import { formatPricingHeadline } from "@/lib/utils";
import { BrandLogo } from "./BrandLogo";

/** Up to `max` labels of features that are present/enabled, for a quick scan. */
function keyFeatureLabels(brand: BrandView, max = 3): string[] {
  return brand.features
    .filter((f) => (typeof f.value === "boolean" ? f.value : Boolean(f.value)))
    .slice(0, max)
    .map((f) => f.label);
}

/**
 * Summary card for a single brand. Used on the category pages.
 * The primary action is an outbound (affiliate) link to the provider.
 */
export function BrandCard({ brand }: { brand: BrandView }) {
  const visitUrl = brand.affiliateLink ?? brand.websiteUrl ?? undefined;
  const features = keyFeatureLabels(brand);

  return (
    <article className="flex h-full flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start gap-3">
        <BrandLogo name={brand.name} logoUrl={brand.logoUrl} size={48} />
        <div className="min-w-0">
          <h3 className="truncate text-base font-bold text-ink">{brand.name}</h3>
          <span className="pill mt-1">{BRAND_TYPE_LABELS[brand.type]}</span>
        </div>
      </div>

      <p className="mt-3 line-clamp-3 text-sm text-ink-muted">
        {brand.description}
      </p>

      {features.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-1.5">
          {features.map((label) => (
            <li
              key={label}
              className="rounded-md bg-slate-100 px-2 py-1 text-xs text-ink-muted"
            >
              {label}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-4 flex items-end justify-between gap-3 border-t border-slate-100 pt-4">
        <div>
          <div className="text-xs uppercase tracking-wide text-ink-subtle">
            Pricing
          </div>
          <div className="text-sm font-semibold text-ink">
            {formatPricingHeadline(brand.pricingInfo)}
          </div>
        </div>
        {visitUrl && (
          <a
            href={visitUrl}
            target="_blank"
            rel="nofollow sponsored noopener"
            className="btn-secondary px-3 py-2 text-xs"
          >
            Visit site
          </a>
        )}
      </div>
    </article>
  );
}
