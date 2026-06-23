"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BRAND_TYPE_LABELS,
  type BrandType,
} from "@/lib/types";

interface BrandOption {
  slug: string;
  name: string;
  type: BrandType;
}

/**
 * Admin tool to (re)generate a comparison between two brands via the AI engine.
 * Brands must share a category — the options are grouped by category to make
 * valid pairs obvious.
 */
export function GenerateComparisonForm({
  brands,
}: {
  brands: BrandOption[];
}) {
  const router = useRouter();
  const [slugA, setSlugA] = useState("");
  const [slugB, setSlugB] = useState("");
  const [status, setStatus] = useState<
    | { state: "idle" }
    | { state: "loading" }
    | { state: "error"; message: string }
    | { state: "done"; slug: string; source: string }
  >({ state: "idle" });

  const grouped = useMemo(() => {
    const groups: Record<BrandType, BrandOption[]> = {
      gym: [],
      meal_prep: [],
      app: [],
    };
    for (const b of brands) groups[b.type].push(b);
    return groups;
  }, [brands]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!slugA || !slugB) {
      setStatus({ state: "error", message: "Choose two brands." });
      return;
    }
    if (slugA === slugB) {
      setStatus({ state: "error", message: "Choose two different brands." });
      return;
    }

    setStatus({ state: "loading" });
    try {
      const res = await fetch("/api/comparisons/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ brandASlug: slugA, brandBSlug: slugB }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setStatus({
          state: "error",
          message: data.error ?? "Generation failed.",
        });
        return;
      }
      setStatus({ state: "done", slug: data.slug, source: data.source });
      router.refresh();
    } catch (err) {
      setStatus({ state: "error", message: (err as Error).message });
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <BrandSelect
          label="Brand A"
          value={slugA}
          onChange={setSlugA}
          grouped={grouped}
        />
        <BrandSelect
          label="Brand B"
          value={slugB}
          onChange={setSlugB}
          grouped={grouped}
        />
      </div>

      <button
        type="submit"
        disabled={status.state === "loading"}
        className="btn-primary"
      >
        {status.state === "loading"
          ? "Generating…"
          : "Generate / refresh comparison"}
      </button>

      {status.state === "error" && (
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {status.message}
        </p>
      )}
      {status.state === "done" && (
        <p className="rounded-lg bg-brand-50 p-3 text-sm text-ink">
          Done — generated via <strong>{status.source}</strong>.{" "}
          <Link
            href={`/compare/${status.slug}`}
            className="font-semibold text-brand-700 hover:underline"
          >
            View comparison →
          </Link>
        </p>
      )}
    </form>
  );
}

function BrandSelect({
  label,
  value,
  onChange,
  grouped,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  grouped: Record<BrandType, BrandOption[]>;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-ink">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
      >
        <option value="">Select a brand…</option>
        {(Object.keys(grouped) as BrandType[]).map((type) =>
          grouped[type].length > 0 ? (
            <optgroup key={type} label={BRAND_TYPE_LABELS[type]}>
              {grouped[type].map((b) => (
                <option key={b.slug} value={b.slug}>
                  {b.name}
                </option>
              ))}
            </optgroup>
          ) : null
        )}
      </select>
    </label>
  );
}
