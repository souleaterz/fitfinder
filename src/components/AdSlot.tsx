"use client";

import { useEffect } from "react";
import { cn } from "@/lib/utils";

/**
 * An ad placement slot, ready for Google AdSense.
 *
 * - When NEXT_PUBLIC_ADSENSE_CLIENT is set, it renders a real AdSense unit.
 *   (Add your real ad-unit ID as the `slot` once you've created the unit in
 *   AdSense, and make sure the AdSense script is loaded — it is, from the root
 *   layout, whenever the client id is set.)
 * - When it's not set, it shows a labelled placeholder in development so you can
 *   see where ads will appear, and renders nothing in production.
 *
 * Keeping placements in one component means you can restyle or density-tune all
 * ad slots from a single file.
 */

const ADSENSE_CLIENT = process.env.NEXT_PUBLIC_ADSENSE_CLIENT;

export function AdSlot({
  slot,
  className,
  format = "auto",
}: {
  /** AdSense ad-unit id once configured; a descriptive name acts as a placeholder until then. */
  slot: string;
  className?: string;
  format?: string;
}) {
  useEffect(() => {
    if (!ADSENSE_CLIENT) return;
    try {
      // @ts-expect-error adsbygoogle is injected by the AdSense script.
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // No-op: ad blockers or a missing script shouldn't break the page.
    }
  }, []);

  if (ADSENSE_CLIENT) {
    return (
      <div className={cn("my-8 text-center", className)} aria-hidden>
        <ins
          className="adsbygoogle"
          style={{ display: "block" }}
          data-ad-client={ADSENSE_CLIENT}
          data-ad-slot={slot}
          data-ad-format={format}
          data-full-width-responsive="true"
        />
      </div>
    );
  }

  // Not configured: dev-only placeholder so positions are visible.
  if (process.env.NODE_ENV === "production") return null;
  return (
    <div
      aria-hidden
      className={cn(
        "my-8 flex min-h-[90px] items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 text-[11px] font-medium uppercase tracking-wider text-ink-subtle",
        className
      )}
    >
      Ad placeholder · {slot}
    </div>
  );
}
