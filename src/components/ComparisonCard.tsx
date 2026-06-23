import Link from "next/link";
import type { ComparisonListItem } from "@/lib/data";
import { BrandLogo } from "./BrandLogo";

/**
 * A linkable summary of one comparison, used in the "popular comparisons" grids
 * on the homepage and category pages.
 */
export function ComparisonCard({ item }: { item: ComparisonListItem }) {
  return (
    <Link
      href={`/compare/${item.slug}`}
      className="group flex h-full flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-colors hover:border-brand-300 hover:bg-brand-50/30"
    >
      <div className="flex items-center gap-3">
        <BrandLogo name={item.brandA.name} logoUrl={item.brandA.logoUrl} size={40} />
        <span className="text-xs font-semibold text-ink-subtle">vs</span>
        <BrandLogo name={item.brandB.name} logoUrl={item.brandB.logoUrl} size={40} />
      </div>

      <h3 className="mt-3 text-base font-bold text-ink group-hover:text-brand-700">
        {item.brandA.name} vs {item.brandB.name}
      </h3>

      <p className="mt-2 line-clamp-3 text-sm text-ink-muted">{item.summary}</p>

      <span className="mt-4 text-sm font-semibold text-brand-700">
        Compare →
      </span>
    </Link>
  );
}
