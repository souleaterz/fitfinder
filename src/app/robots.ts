import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/seo";

/** robots.txt — index everything public, keep admin and API out of the index. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/api/"],
    },
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
