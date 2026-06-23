/**
 * Pros and cons for a single brand, shown as two short lists.
 * Two of these sit side by side on a comparison page (one per brand).
 */
export function ProsConsCard({
  name,
  pros,
  cons,
}: {
  name: string;
  pros: string[];
  cons: string[];
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <h3 className="text-base font-bold text-ink">{name}</h3>

      <div className="mt-4">
        <div className="text-xs font-semibold uppercase tracking-wide text-brand-700">
          Pros
        </div>
        <ul className="mt-2 space-y-1.5">
          {pros.map((item, i) => (
            <li key={i} className="flex gap-2 text-sm text-ink">
              <span aria-hidden className="mt-0.5 font-bold text-brand-600">
                +
              </span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-4">
        <div className="text-xs font-semibold uppercase tracking-wide text-ink-subtle">
          Cons
        </div>
        <ul className="mt-2 space-y-1.5">
          {cons.map((item, i) => (
            <li key={i} className="flex gap-2 text-sm text-ink-muted">
              <span aria-hidden className="mt-0.5 font-bold text-slate-400">
                −
              </span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
