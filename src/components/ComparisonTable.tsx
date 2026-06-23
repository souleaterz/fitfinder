import { cn } from "@/lib/utils";
import type { ComparisonRow, ComparisonRowCategory } from "@/lib/types";

/**
 * The core comparison table: feature-by-feature, brand A vs brand B.
 *
 * Rows are grouped by category (pricing → coverage → features → other) with a
 * subheading per group. On small screens the table scrolls horizontally rather
 * than collapsing, so columns always stay aligned.
 */

const CATEGORY_LABELS: Record<ComparisonRowCategory, string> = {
  pricing: "Pricing",
  coverage: "Coverage & access",
  features: "Features",
  other: "Other",
};

const CATEGORY_ORDER: ComparisonRowCategory[] = [
  "pricing",
  "coverage",
  "features",
  "other",
];

/** Colour-code obvious yes/no/empty values; leave everything else plain. */
function valueClasses(value: string): string {
  const v = value.trim().toLowerCase();
  if (v === "yes") return "text-brand-700 font-medium";
  if (v === "no" || v === "—" || v === "-" || v === "") return "text-ink-subtle";
  return "text-ink";
}

export function ComparisonTable({
  rows,
  brandAName,
  brandBName,
}: {
  rows: ComparisonRow[];
  brandAName: string;
  brandBName: string;
}) {
  const grouped = CATEGORY_ORDER.map((category) => ({
    category,
    items: rows.filter((r) => r.category === category),
  })).filter((g) => g.items.length > 0);

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200">
      <table className="w-full min-w-[36rem] border-collapse text-sm">
        <caption className="sr-only">
          Comparison of {brandAName} and {brandBName}
        </caption>
        <thead>
          <tr className="bg-slate-50 text-left">
            <th scope="col" className="w-1/3 px-4 py-3 font-semibold text-ink">
              Feature
            </th>
            <th scope="col" className="px-4 py-3 font-semibold text-ink">
              {brandAName}
            </th>
            <th scope="col" className="px-4 py-3 font-semibold text-ink">
              {brandBName}
            </th>
          </tr>
        </thead>
        <tbody>
          {grouped.map((group) => (
            <GroupRows
              key={group.category}
              label={CATEGORY_LABELS[group.category]}
              items={group.items}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}

function GroupRows({
  label,
  items,
}: {
  label: string;
  items: ComparisonRow[];
}) {
  return (
    <>
      <tr>
        <th
          scope="colgroup"
          colSpan={3}
          className="bg-slate-100/70 px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-ink-subtle"
        >
          {label}
        </th>
      </tr>
      {items.map((row, i) => (
        <tr key={`${row.feature}-${i}`} className="border-t border-slate-100">
          <th
            scope="row"
            className="px-4 py-3 text-left font-medium text-ink-muted"
          >
            {row.feature}
          </th>
          <td className={cn("px-4 py-3", valueClasses(row.brandA))}>
            {row.brandA}
          </td>
          <td className={cn("px-4 py-3", valueClasses(row.brandB))}>
            {row.brandB}
          </td>
        </tr>
      ))}
    </>
  );
}
