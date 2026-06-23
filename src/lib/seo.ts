import type { Metadata } from "next";

/** Site-wide SEO constants and metadata helpers. */

export const SITE_NAME = "FitFinder";
export const SITE_TAGLINE = "Compare UK Gyms, Meal Prep & Fitness Apps";
export const SITE_DESCRIPTION =
  "Compare UK gym memberships, meal prep services and fitness apps side by side. See prices, features and differences at a glance.";

/** Base site URL with any trailing slash removed. */
export function siteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  return raw.replace(/\/$/, "");
}

/** Turn a path into an absolute URL. */
export function absoluteUrl(path: string): string {
  if (!path || path === "/") return siteUrl();
  return path.startsWith("/") ? `${siteUrl()}${path}` : `${siteUrl()}/${path}`;
}

/**
 * Build a Next.js Metadata object with sensible defaults: canonical URL plus
 * Open Graph and Twitter card tags for nice link previews.
 *
 * The page `title` is used as-is; the root layout's title template appends
 * "| FitFinder" to the document title automatically.
 */
export function buildMetadata(opts: {
  title: string;
  description: string;
  path?: string;
  type?: "website" | "article";
}): Metadata {
  const url = opts.path ? absoluteUrl(opts.path) : siteUrl();
  const ogTitle = opts.title.includes(SITE_NAME)
    ? opts.title
    : `${opts.title} | ${SITE_NAME}`;

  return {
    title: opts.title,
    description: opts.description,
    alternates: { canonical: url },
    openGraph: {
      title: ogTitle,
      description: opts.description,
      url,
      siteName: SITE_NAME,
      locale: "en_GB",
      type: opts.type ?? "website",
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description: opts.description,
    },
  };
}
