"use client";

import { useMemo, useState } from "react";
import type { BrandView } from "@/lib/brand";
import { BRAND_TYPE_LABELS, type BrandType } from "@/lib/types";
import { cn } from "@/lib/utils";
import { BrandCard } from "@/components/BrandCard";

type Filter = "all" | BrandType;

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "gym", label: BRAND_TYPE_LABELS.gym },
  { value: "meal_prep", label: BRAND_TYPE_LABELS.meal_prep },
  { value: "app", label: BRAND_TYPE_LABELS.app },
];

/**
 * Homepage search + category filter. Filters the full brand list client-side by
 * name/description and category. Defaults to showing everything so it doubles as
 * a browse grid.
 */
export function HomeSearch({ brands }: { brands: BrandView[] }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return brands.filter((b) => {
      if (filter !== "all" && b.type !== filter) return false;
      if (!q) return true;
      return (
        b.name.toLowerCase().includes(q) ||
        b.description.toLowerCase().includes(q)
      );
    });
  }, [brands, query, filter]);

  return (
    <section>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-2xl font-bold tracking-tight text-ink">
          Find a brand
        </h2>
        <div className="relative w-full sm:max-w-xs">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search gyms, meal prep, apps…"
            aria-label="Search brands"
            className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm focus-visible:ring-brand-600"
          />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {FILTERS.map((f) => {
          const active = f.value === filter;
          return (
            <button
              key={f.value}
              type="button"
              onClick={() => setFilter(f.value)}
              aria-pressed={active}
              className={cn(
                "rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
                active
                  ? "border-brand-600 bg-brand-600 text-white"
                  : "border-slate-300 bg-white text-ink-muted hover:bg-slate-50"
              )}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      <p className="mt-4 text-sm text-ink-subtle">
        {results.length} {results.length === 1 ? "brand" : "brands"}
        {filter !== "all" ? ` in ${BRAND_TYPE_LABELS[filter].toLowerCase()}` : ""}
        {query.trim() ? ` matching “${query.trim()}”` : ""}
      </p>

      {results.length === 0 ? (
        <p className="mt-6 rounded-xl border border-dashed border-slate-300 p-8 text-center text-ink-muted">
          No brands match. Try a different search or filter.
        </p>
      ) : (
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((brand) => (
            <BrandCard key={brand.id} brand={brand} />
          ))}
        </div>
      )}
    </section>
  );
}
