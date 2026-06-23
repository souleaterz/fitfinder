"use client";

import { useState } from "react";

/**
 * Site wordmark.
 *
 * Uses the uploaded logo at /public/logo.png when present, and falls back to the
 * built-in "FF" monogram + text if the file is missing — so the header never
 * breaks whether or not the logo has been added yet.
 *
 * To use your own logo: save a tightly-cropped PNG (trim the surrounding
 * whitespace) as `public/logo.png`. A height of ~36px is rendered, so an image
 * around 360×96px looks crisp on retina screens.
 */
export function Logo() {
  const [ok, setOk] = useState(true);

  if (ok) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src="/logo.png"
        alt="FitFinder"
        className="h-9 w-auto"
        onError={() => setOk(false)}
      />
    );
  }

  return (
    <span className="flex items-center gap-2">
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-sm font-bold text-white">
        FF
      </span>
      <span className="text-lg font-bold tracking-tight text-ink">FitFinder</span>
    </span>
  );
}
