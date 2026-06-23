"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { BrandView } from "@/lib/brand";
import type {
  BrandType,
  FeatureItem,
  PricingPlan,
  PricingUnit,
} from "@/lib/types";
import { STANDARD_FEATURE_LABELS } from "@/lib/categoryFields";

/**
 * Create/edit form for a brand — fully structured (no JSON to type).
 *
 * You fill in plans, tick features, and enter coverage with normal inputs; the
 * form assembles the typed objects the API expects. The headline "from" price,
 * its unit, and the "has free tier" flag are derived automatically from the
 * plans, so there's less to fill in.
 */

const TYPE_OPTIONS: { value: BrandType; label: string }[] = [
  { value: "gym", label: "Gym" },
  { value: "meal_prep", label: "Meal prep" },
  { value: "app", label: "App" },
];

const PRICING_UNITS: PricingUnit[] = [
  "per month",
  "per week",
  "per meal",
  "per year",
  "one-off",
];

const DEFAULT_UNIT: Record<BrandType, PricingUnit> = {
  gym: "per month",
  meal_prep: "per meal",
  app: "per month",
};

const DEFAULT_METRIC_LABELS: Record<BrandType, string[]> = {
  gym: [],
  meal_prep: ["Protein per meal (typical)", "Calories per meal (typical)"],
  app: ["Primary use", "Exercise library"],
};

// --- Editable row shapes (strings for inputs; parsed on submit) ---
type PlanRow = { name: string; price: string; unit: PricingUnit; notes: string };
type FeatureRow = {
  label: string;
  kind: "yesno" | "text";
  bool: boolean;
  text: string;
};
type MetricRow = { label: string; value: string };

function planToRow(p: PricingPlan): PlanRow {
  return {
    name: p.name,
    price: p.price === null ? "" : String(p.price),
    unit: p.unit,
    notes: p.notes ?? "",
  };
}

function featureToRow(f: FeatureItem): FeatureRow {
  if (typeof f.value === "boolean") {
    return { label: f.label, kind: "yesno", bool: f.value, text: "" };
  }
  return { label: f.label, kind: "text", bool: false, text: f.value };
}

function defaultFeatureRows(type: BrandType): FeatureRow[] {
  return STANDARD_FEATURE_LABELS[type].map((label) => ({
    label,
    kind: "yesno",
    bool: false,
    text: "",
  }));
}

function defaultMetricRows(type: BrandType): MetricRow[] {
  return DEFAULT_METRIC_LABELS[type].map((label) => ({ label, value: "" }));
}

function parseList(s: string): string[] {
  return s
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);
}

export function BrandForm({
  mode,
  brand,
}: {
  mode: "create" | "edit";
  brand?: BrandView;
}) {
  const router = useRouter();
  const initialType: BrandType = brand?.type ?? "gym";

  // Basic fields
  const [name, setName] = useState(brand?.name ?? "");
  const [slug, setSlug] = useState(brand?.slug ?? "");
  const [type, setType] = useState<BrandType>(initialType);
  const [websiteUrl, setWebsiteUrl] = useState(brand?.websiteUrl ?? "");
  const [logoUrl, setLogoUrl] = useState(brand?.logoUrl ?? "");
  const [affiliateLink, setAffiliateLink] = useState(brand?.affiliateLink ?? "");
  const [description, setDescription] = useState(brand?.description ?? "");

  // Pricing
  const [currency, setCurrency] = useState(brand?.pricingInfo.currency ?? "GBP");
  const [freeTrialDays, setFreeTrialDays] = useState(
    brand?.pricingInfo.freeTrialDays ? String(brand.pricingInfo.freeTrialDays) : ""
  );
  const [plans, setPlans] = useState<PlanRow[]>(
    brand?.pricingInfo.plans?.length
      ? brand.pricingInfo.plans.map(planToRow)
      : [{ name: "", price: "", unit: DEFAULT_UNIT[initialType], notes: "" }]
  );

  // Features
  const [features, setFeatures] = useState<FeatureRow[]>(
    brand?.features?.length
      ? brand.features.map(featureToRow)
      : defaultFeatureRows(initialType)
  );

  // Coverage
  const [coverageSummary, setCoverageSummary] = useState(
    brand?.coverage.summary ?? ""
  );
  const [locationCount, setLocationCount] = useState(
    brand?.coverage.locationCount ? String(brand.coverage.locationCount) : ""
  );
  const [regions, setRegions] = useState(
    brand?.coverage.regions?.join(", ") ?? ""
  );
  const [platforms, setPlatforms] = useState(
    brand?.coverage.platforms?.join(", ") ?? ""
  );
  const [deliveryDays, setDeliveryDays] = useState(
    brand?.coverage.deliveryDays?.join(", ") ?? ""
  );
  const [coverageNotes, setCoverageNotes] = useState(brand?.coverage.notes ?? "");

  // Metrics
  const [metrics, setMetrics] = useState<MetricRow[]>(
    brand?.metrics?.length
      ? brand.metrics.map((m) => ({ label: m.label, value: m.value }))
      : defaultMetricRows(initialType)
  );

  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [describing, setDescribing] = useState(false);
  const [describeError, setDescribeError] = useState<string | null>(null);

  function handleTypeChange(next: BrandType) {
    setType(next);
    // On a new brand, swap to the new category's standard fields.
    if (mode === "create") {
      setFeatures(defaultFeatureRows(next));
      setMetrics(defaultMetricRows(next));
      setPlans((cur) =>
        cur.map((p) => (p.name || p.price ? p : { ...p, unit: DEFAULT_UNIT[next] }))
      );
    }
  }

  // --- Plan row helpers ---
  function updatePlan(i: number, patch: Partial<PlanRow>) {
    setPlans((cur) => cur.map((p, idx) => (idx === i ? { ...p, ...patch } : p)));
  }
  function addPlan() {
    setPlans((cur) => [
      ...cur,
      { name: "", price: "", unit: DEFAULT_UNIT[type], notes: "" },
    ]);
  }
  function removePlan(i: number) {
    setPlans((cur) => cur.filter((_, idx) => idx !== i));
  }

  // --- Feature row helpers ---
  function updateFeature(i: number, patch: Partial<FeatureRow>) {
    setFeatures((cur) =>
      cur.map((f, idx) => (idx === i ? { ...f, ...patch } : f))
    );
  }
  function addFeature() {
    setFeatures((cur) => [
      ...cur,
      { label: "", kind: "yesno", bool: false, text: "" },
    ]);
  }
  function removeFeature(i: number) {
    setFeatures((cur) => cur.filter((_, idx) => idx !== i));
  }

  // --- Metric row helpers ---
  function updateMetric(i: number, patch: Partial<MetricRow>) {
    setMetrics((cur) => cur.map((m, idx) => (idx === i ? { ...m, ...patch } : m)));
  }
  function addMetric() {
    setMetrics((cur) => [...cur, { label: "", value: "" }]);
  }
  function removeMetric(i: number) {
    setMetrics((cur) => cur.filter((_, idx) => idx !== i));
  }

  function buildPayload() {
    // Plans → typed objects, deriving from / fromUnit / hasFreeTier.
    const planObjs: PricingPlan[] = [];
    for (const p of plans) {
      if (!p.name.trim()) continue;
      const priceTrim = p.price.trim();
      let price: number | null;
      if (priceTrim === "") {
        price = null;
      } else {
        const n = Number(priceTrim);
        if (Number.isNaN(n)) {
          throw new Error(`Plan "${p.name}" has an invalid price.`);
        }
        price = n;
      }
      planObjs.push({
        name: p.name.trim(),
        price,
        unit: p.unit,
        ...(p.notes.trim() ? { notes: p.notes.trim() } : {}),
      });
    }

    const numericPrices = planObjs
      .map((p) => p.price)
      .filter((n): n is number => n !== null);
    const from = numericPrices.length ? Math.min(...numericPrices) : undefined;
    const fromUnit =
      from !== undefined
        ? planObjs.find((p) => p.price === from)?.unit
        : undefined;
    const hasFreeTier = planObjs.some((p) => p.price === 0);
    const ftd = freeTrialDays.trim() ? Number(freeTrialDays.trim()) : undefined;
    if (ftd !== undefined && Number.isNaN(ftd)) {
      throw new Error("Free trial days must be a number.");
    }

    const pricingInfo = {
      currency: currency.trim() || "GBP",
      ...(from !== undefined ? { from, fromUnit } : {}),
      ...(ftd ? { freeTrialDays: ftd } : {}),
      ...(hasFreeTier ? { hasFreeTier: true } : {}),
      plans: planObjs,
    };

    const featureObjs: FeatureItem[] = features
      .filter((f) => f.label.trim())
      .map((f) => ({
        label: f.label.trim(),
        value: f.kind === "yesno" ? f.bool : f.text.trim(),
      }));

    const coverage: Record<string, unknown> = {
      summary: coverageSummary.trim(),
    };
    if (type === "gym") {
      if (locationCount.trim()) {
        const lc = Number(locationCount.trim());
        if (Number.isNaN(lc)) throw new Error("Location count must be a number.");
        coverage.locationCount = lc;
      }
      const r = parseList(regions);
      if (r.length) coverage.regions = r;
    } else if (type === "meal_prep") {
      const r = parseList(regions);
      if (r.length) coverage.regions = r;
      const dd = parseList(deliveryDays);
      if (dd.length) coverage.deliveryDays = dd;
    } else if (type === "app") {
      const pf = parseList(platforms);
      if (pf.length) coverage.platforms = pf;
    }
    if (coverageNotes.trim()) coverage.notes = coverageNotes.trim();

    const metricObjs = metrics
      .filter((m) => m.label.trim() && m.value.trim())
      .map((m) => ({ label: m.label.trim(), value: m.value.trim() }));

    return {
      name: name.trim(),
      slug: slug.trim(),
      type,
      websiteUrl: websiteUrl.trim() || null,
      logoUrl: logoUrl.trim() || null,
      affiliateLink: affiliateLink.trim() || null,
      description: description.trim(),
      pricingInfo,
      features: featureObjs,
      coverage,
      metrics: metricObjs.length ? metricObjs : null,
    };
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    let payload;
    try {
      payload = buildPayload();
    } catch (err) {
      setError((err as Error).message);
      return;
    }

    setSaving(true);
    try {
      const url =
        mode === "create"
          ? "/api/admin/brands"
          : `/api/admin/brands/${brand!.id}`;
      const res = await fetch(url, {
        method: mode === "create" ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        const issues = data.issues
          ? ` (${JSON.stringify(data.issues.fieldErrors ?? data.issues)})`
          : "";
        setError(`${data.error ?? "Save failed."}${issues}`);
        return;
      }
      router.push("/admin");
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  /** Summarise what's been entered so the AI description is grounded in it. */
  function buildDescribeContext(): string {
    const lines: string[] = [];
    const feats = features
      .filter((f) => (f.kind === "yesno" ? f.bool : f.text.trim()))
      .map((f) => (f.kind === "text" ? `${f.label}: ${f.text.trim()}` : f.label));
    if (feats.length) lines.push("Features: " + feats.join(", "));
    const planBits = plans
      .filter((p) => p.name.trim())
      .map((p) => {
        const price = p.price.trim() === "" ? "custom" : `${p.price} ${p.unit}`;
        return `${p.name.trim()} (${price})`;
      });
    if (planBits.length) lines.push("Plans: " + planBits.join("; "));
    if (coverageSummary.trim()) lines.push("Coverage: " + coverageSummary.trim());
    return lines.join("\n");
  }

  /** Ask the (cheap, Haiku) model to draft a neutral description. */
  async function onDescribe() {
    if (!name.trim()) {
      setDescribeError("Enter the brand name first.");
      return;
    }
    setDescribing(true);
    setDescribeError(null);
    try {
      const res = await fetch("/api/admin/brands/describe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, type, context: buildDescribeContext() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setDescribeError(data.error ?? "Couldn't draft a description.");
        return;
      }
      if (data.description) setDescription(data.description);
    } catch (err) {
      setDescribeError((err as Error).message);
    } finally {
      setDescribing(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-8">
      {/* Basics */}
      <Section title="Basics">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Name">
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} required />
          </Field>
          <Field label="Slug" hint="lowercase, hyphens only, e.g. puregym">
            <input
              className="input"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              pattern="[a-z0-9-]+"
              required
            />
          </Field>
          <Field label="Category">
            <select
              className="input"
              value={type}
              onChange={(e) => handleTypeChange(e.target.value as BrandType)}
            >
              {TYPE_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Website URL">
            <input className="input" type="url" value={websiteUrl} onChange={(e) => setWebsiteUrl(e.target.value)} placeholder="https://…" />
          </Field>
          <Field label="Logo URL" hint="optional — falls back to a monogram">
            <input className="input" type="url" value={logoUrl} onChange={(e) => setLogoUrl(e.target.value)} placeholder="https://…" />
          </Field>
          <Field label="Affiliate link" hint="optional">
            <input className="input" type="url" value={affiliateLink} onChange={(e) => setAffiliateLink(e.target.value)} placeholder="https://…" />
          </Field>
        </div>
        <div className="mt-4">
          <div className="mb-1 flex items-center justify-between">
            <span className="text-sm font-medium text-ink">Description</span>
            <button
              type="button"
              onClick={onDescribe}
              disabled={describing || !name.trim()}
              className="text-xs font-medium text-brand-700 hover:underline disabled:opacity-50"
            >
              {describing ? "Writing…" : "✨ AI draft"}
            </button>
          </div>
          <textarea
            className="input min-h-[5rem]"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />
          {describeError && (
            <p className="mt-1 text-xs text-red-600">{describeError}</p>
          )}
        </div>
      </Section>

      {/* Pricing */}
      <Section
        title="Pricing"
        hint="The headline “from” price and free-tier flag are worked out from your plans automatically."
      >
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Currency">
            <input className="input" value={currency} onChange={(e) => setCurrency(e.target.value)} />
          </Field>
          <Field label="Free trial (days)" hint="optional">
            <input className="input" inputMode="numeric" value={freeTrialDays} onChange={(e) => setFreeTrialDays(e.target.value)} placeholder="e.g. 7" />
          </Field>
        </div>

        <div className="mt-4 space-y-3">
          <div className="text-sm font-medium text-ink">Plans</div>
          {plans.map((p, i) => (
            <div key={i} className="grid items-end gap-2 sm:grid-cols-12">
              <div className="sm:col-span-3">
                <label className="text-xs text-ink-subtle">Name</label>
                <input className="input" value={p.name} onChange={(e) => updatePlan(i, { name: e.target.value })} placeholder="e.g. Standard" />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs text-ink-subtle">Price</label>
                <input className="input" inputMode="decimal" value={p.price} onChange={(e) => updatePlan(i, { price: e.target.value })} placeholder="0 = free, blank = custom" />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs text-ink-subtle">Unit</label>
                <select className="input" value={p.unit} onChange={(e) => updatePlan(i, { unit: e.target.value as PricingUnit })}>
                  {PRICING_UNITS.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-4">
                <label className="text-xs text-ink-subtle">Notes</label>
                <input className="input" value={p.notes} onChange={(e) => updatePlan(i, { notes: e.target.value })} placeholder="optional" />
              </div>
              <div className="sm:col-span-1">
                <button type="button" onClick={() => removePlan(i)} className="text-sm text-red-600 hover:underline" aria-label="Remove plan">
                  Remove
                </button>
              </div>
            </div>
          ))}
          <button type="button" onClick={addPlan} className="btn-secondary px-3 py-1.5 text-xs">
            + Add plan
          </button>
        </div>
      </Section>

      {/* Features */}
      <Section
        title="Features"
        hint="Keep the standard labels so this brand lines up with others in its category."
      >
        <div className="space-y-2">
          {features.map((f, i) => {
            const selectValue = f.kind === "text" ? "text" : f.bool ? "yes" : "no";
            return (
              <div key={i} className="grid items-end gap-2 sm:grid-cols-12">
                <div className="sm:col-span-5">
                  <label className="text-xs text-ink-subtle">Feature</label>
                  <input className="input" value={f.label} onChange={(e) => updateFeature(i, { label: e.target.value })} />
                </div>
                <div className="sm:col-span-3">
                  <label className="text-xs text-ink-subtle">Value</label>
                  <select
                    className="input"
                    value={selectValue}
                    onChange={(e) => {
                      const v = e.target.value;
                      if (v === "yes") updateFeature(i, { kind: "yesno", bool: true });
                      else if (v === "no") updateFeature(i, { kind: "yesno", bool: false });
                      else updateFeature(i, { kind: "text" });
                    }}
                  >
                    <option value="yes">Yes</option>
                    <option value="no">No</option>
                    <option value="text">Text…</option>
                  </select>
                </div>
                <div className="sm:col-span-3">
                  {f.kind === "text" && (
                    <>
                      <label className="text-xs text-ink-subtle">Detail</label>
                      <input className="input" value={f.text} onChange={(e) => updateFeature(i, { text: e.target.value })} placeholder="e.g. On Plus plan" />
                    </>
                  )}
                </div>
                <div className="sm:col-span-1">
                  <button type="button" onClick={() => removeFeature(i)} className="text-sm text-red-600 hover:underline" aria-label="Remove feature">
                    Remove
                  </button>
                </div>
              </div>
            );
          })}
          <div className="flex gap-3">
            <button type="button" onClick={addFeature} className="btn-secondary px-3 py-1.5 text-xs">
              + Add feature
            </button>
            <button
              type="button"
              onClick={() => setFeatures(defaultFeatureRows(type))}
              className="text-xs font-medium text-ink-muted hover:text-ink"
            >
              Reset to standard labels
            </button>
          </div>
        </div>
      </Section>

      {/* Coverage */}
      <Section title="Coverage">
        <Field label="Summary" hint="one line, e.g. “Nationwide UK coverage” or “iOS, Android & Web”">
          <input className="input" value={coverageSummary} onChange={(e) => setCoverageSummary(e.target.value)} required />
        </Field>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {type === "gym" && (
            <>
              <Field label="UK location count" hint="optional, number">
                <input className="input" inputMode="numeric" value={locationCount} onChange={(e) => setLocationCount(e.target.value)} placeholder="e.g. 400" />
              </Field>
              <Field label="Regions" hint="comma-separated">
                <input className="input" value={regions} onChange={(e) => setRegions(e.target.value)} placeholder="England, Scotland, Wales" />
              </Field>
            </>
          )}
          {type === "meal_prep" && (
            <>
              <Field label="Delivery regions" hint="comma-separated">
                <input className="input" value={regions} onChange={(e) => setRegions(e.target.value)} placeholder="UK mainland" />
              </Field>
              <Field label="Delivery days" hint="comma-separated">
                <input className="input" value={deliveryDays} onChange={(e) => setDeliveryDays(e.target.value)} placeholder="Mon, Tue, Wed" />
              </Field>
            </>
          )}
          {type === "app" && (
            <Field label="Platforms" hint="comma-separated">
              <input className="input" value={platforms} onChange={(e) => setPlatforms(e.target.value)} placeholder="iOS, Android, Web" />
            </Field>
          )}
          <Field label="Notes" hint="optional">
            <input className="input" value={coverageNotes} onChange={(e) => setCoverageNotes(e.target.value)} />
          </Field>
        </div>
      </Section>

      {/* Metrics */}
      <Section title="Metrics" hint="optional — short stats shown in the table">
        <div className="space-y-2">
          {metrics.map((m, i) => (
            <div key={i} className="grid items-end gap-2 sm:grid-cols-12">
              <div className="sm:col-span-5">
                <label className="text-xs text-ink-subtle">Label</label>
                <input className="input" value={m.label} onChange={(e) => updateMetric(i, { label: e.target.value })} placeholder="e.g. Protein per meal" />
              </div>
              <div className="sm:col-span-6">
                <label className="text-xs text-ink-subtle">Value</label>
                <input className="input" value={m.value} onChange={(e) => updateMetric(i, { value: e.target.value })} placeholder="e.g. 30–45g" />
              </div>
              <div className="sm:col-span-1">
                <button type="button" onClick={() => removeMetric(i)} className="text-sm text-red-600 hover:underline" aria-label="Remove metric">
                  Remove
                </button>
              </div>
            </div>
          ))}
          <button type="button" onClick={addMetric} className="btn-secondary px-3 py-1.5 text-xs">
            + Add metric
          </button>
        </div>
      </Section>

      {error && (
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>
      )}

      <div className="flex items-center gap-3">
        <button type="submit" disabled={saving} className="btn-primary">
          {saving ? "Saving…" : mode === "create" ? "Create brand" : "Save changes"}
        </button>
        <button type="button" onClick={() => router.push("/admin")} className="btn-secondary">
          Cancel
        </button>
      </div>

      <style jsx>{`
        :global(.input) {
          width: 100%;
          border-radius: 0.5rem;
          border: 1px solid rgb(203 213 225);
          padding: 0.5rem 0.75rem;
          font-size: 0.875rem;
        }
      `}</style>
    </form>
  );
}

function Section({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5">
      <h2 className="text-base font-bold text-ink">{title}</h2>
      {hint && <p className="mt-0.5 text-xs text-ink-subtle">{hint}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-ink">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-ink-subtle">{hint}</span>}
    </label>
  );
}
