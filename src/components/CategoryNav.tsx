import Link from "next/link";
import { cn } from "@/lib/utils";
import {
  BRAND_TYPE_LABELS,
  BRAND_TYPE_PATH,
  type BrandType,
} from "@/lib/types";

const ORDER: BrandType[] = ["gym", "meal_prep", "app"];

/** Tabbed navigation between the three comparison categories. */
export function CategoryNav({ active }: { active?: BrandType }) {
  return (
    <nav
      aria-label="Categories"
      className="flex flex-wrap gap-2"
    >
      {ORDER.map((type) => {
        const isActive = type === active;
        return (
          <Link
            key={type}
            href={`/${BRAND_TYPE_PATH[type]}`}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "rounded-full border px-4 py-2 text-sm font-medium transition-colors",
              isActive
                ? "border-brand-600 bg-brand-600 text-white"
                : "border-slate-300 bg-white text-ink-muted hover:bg-slate-50"
            )}
          >
            {BRAND_TYPE_LABELS[type]}
          </Link>
        );
      })}
    </nav>
  );
}
