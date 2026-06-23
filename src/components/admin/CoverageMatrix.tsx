"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BRAND_TYPE_LABELS, type BrandType } from "@/lib/types";

export interface CoveragePair {
  aSlug: string;
  aName: string;
  bSlug: string;
  bName: string;
}

export interface CoverageGroup {
  type: BrandType;
  totalPairs: number;
  comparedCount: number;
  missing: CoveragePair[];
}

/**
 * Shows, per category, which brand pairs haven't been compared yet, with a
 * one-click generate for each (and a "generate all" per category). Generation
 * uses the cheap Haiku comparison engine — well under a penny per pair.
 */
export function CoverageMatrix({ groups }: { groups: CoverageGroup[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function generate(aSlug: string, bSlug: string) {
    const res = await fetch("/api/comparisons/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ brandASlug: aSlug, brandBSlug: bSlug }),
    });
    if (!res.ok) {
      const d = await res.json().catch(() => ({}));
      throw new Error(d.error ?? "Generation failed.");
    }
  }

  async function onGenerateOne(pair: CoveragePair) {
    const key = `${pair.aSlug}|${pair.bSlug}`;
    setBusy(key);
    setError(null);
    try {
      await generate(pair.aSlug, pair.bSlug);
      router.refresh();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(null);
    }
  }

  async function onGenerateAll(group: CoverageGroup) {
    const key = `all:${group.type}`;
    setBusy(key);
    setError(null);
    try {
      for (const pair of group.missing) {
        await generate(pair.aSlug, pair.bSlug);
      }
      router.refresh();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-6">
      {error && (
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>
      )}

      {groups.map((group) => {
        const allKey = `all:${group.type}`;
        return (
          <div
            key={group.type}
            className="rounded-xl border border-slate-200 bg-white p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-ink">
                  {BRAND_TYPE_LABELS[group.type]}
                </h3>
                <p className="text-xs text-ink-subtle">
                  {group.comparedCount} of {group.totalPairs} pairs compared
                </p>
              </div>
              {group.missing.length > 0 && (
                <button
                  type="button"
                  onClick={() => onGenerateAll(group)}
                  disabled={busy !== null}
                  className="btn-primary px-3 py-1.5 text-xs disabled:opacity-50"
                >
                  {busy === allKey
                    ? "Generating…"
                    : `Generate all ${group.missing.length}`}
                </button>
              )}
            </div>

            {group.totalPairs === 0 ? (
              <p className="mt-3 text-sm text-ink-muted">
                Add at least two {BRAND_TYPE_LABELS[group.type].toLowerCase()} to
                compare them.
              </p>
            ) : group.missing.length === 0 ? (
              <p className="mt-3 text-sm font-medium text-brand-700">
                All pairs compared ✓
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-slate-100">
                {group.missing.map((pair) => {
                  const key = `${pair.aSlug}|${pair.bSlug}`;
                  return (
                    <li
                      key={key}
                      className="flex items-center justify-between gap-3 py-2"
                    >
                      <span className="text-sm text-ink">
                        {pair.aName} <span className="text-ink-subtle">vs</span>{" "}
                        {pair.bName}
                      </span>
                      <button
                        type="button"
                        onClick={() => onGenerateOne(pair)}
                        disabled={busy !== null}
                        className="btn-secondary px-3 py-1.5 text-xs disabled:opacity-50"
                      >
                        {busy === key ? "Generating…" : "Generate"}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        );
      })}
    </div>
  );
}
