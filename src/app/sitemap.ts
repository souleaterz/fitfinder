import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/seo";
import { getAllComparisonSlugs } from "@/lib/data";
import { getAllPosts } from "@/data/blog";

// Generated per request so newly created comparisons appear without a rebuild.
export const dynamic = "force-dynamic";

/**
 * XML sitemap. Includes the homepage, category pages, every guide and every
 * generated comparison. The comparison lookup is wrapped so a build without a
 * database connection still produces a valid (static-only) sitemap.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    "/",
    "/gyms",
    "/meal-prep",
    "/apps",
    "/blog",
  ].map((path) => ({
    url: absoluteUrl(path),
    lastModified: now,
    changeFrequency: "weekly",
  }));

  const posts: MetadataRoute.Sitemap = getAllPosts().map((post) => ({
    url: absoluteUrl(`/blog/${post.slug}`),
    lastModified: new Date(post.date),
    changeFrequency: "monthly",
  }));

  let comparisons: MetadataRoute.Sitemap = [];
  try {
    const slugs = await getAllComparisonSlugs();
    comparisons = slugs.map((c) => ({
      url: absoluteUrl(`/compare/${c.slug}`),
      lastModified: c.updatedAt,
      changeFrequency: "weekly",
    }));
  } catch (err) {
    console.warn("[sitemap] could not load comparisons:", err);
  }

  return [...staticRoutes, ...posts, ...comparisons];
}
