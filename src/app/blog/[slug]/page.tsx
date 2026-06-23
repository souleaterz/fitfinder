import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/Container";
import { AdSlot } from "@/components/AdSlot";
import { getAllPosts, getPostBySlug } from "@/data/blog";
import { BRAND_TYPE_LABELS, BRAND_TYPE_PATH } from "@/lib/types";
import { buildMetadata } from "@/lib/seo";

/** Pre-render every guide at build time. */
export function generateStaticParams() {
  return getAllPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const post = getPostBySlug(params.slug);
  if (!post) return { title: "Guide not found", robots: { index: false } };
  return buildMetadata({
    title: post.title,
    description: post.description,
    path: `/blog/${post.slug}`,
    type: "article",
  });
}

/** Turn a comparison slug into a readable link label. */
function prettyComparison(slug: string): string {
  return slug
    .split("-vs-")
    .map((part) =>
      part
        .split("-")
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" ")
    )
    .join(" vs ");
}

export default function BlogPostPage({
  params,
}: {
  params: { slug: string };
}) {
  const post = getPostBySlug(params.slug);
  if (!post) notFound();

  return (
    <Container className="py-10">
      <article className="mx-auto max-w-2xl">
        <nav aria-label="Breadcrumb" className="text-sm text-ink-subtle">
          <Link href="/blog" className="hover:text-brand-700">
            Guides
          </Link>
          <span className="mx-2">/</span>
          <span className="text-ink-muted">{post.title}</span>
        </nav>

        <header className="mt-4">
          <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            {post.title}
          </h1>
          <div className="mt-3 text-sm text-ink-subtle">
            {new Date(post.date).toLocaleDateString("en-GB", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}{" "}
            · {post.readingTime}
          </div>
        </header>

        <div className="mt-8 space-y-8">
          {post.sections.map((section, i) => (
            <section key={i}>
              {section.heading && (
                <h2 className="text-xl font-bold text-ink">
                  {section.heading}
                </h2>
              )}
              {section.paragraphs?.map((p, j) => (
                <p
                  key={j}
                  className="mt-3 leading-relaxed text-ink-muted first:mt-2"
                >
                  {p}
                </p>
              ))}
              {section.bullets && (
                <ul className="mt-3 list-disc space-y-1.5 pl-5 text-ink-muted">
                  {section.bullets.map((b, j) => (
                    <li key={j}>{b}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        <AdSlot slot="blog-incontent" />

        {/* Related links */}
        {(post.relatedComparisons?.length || post.relatedCategory) && (
          <aside className="mt-12 rounded-xl border border-slate-200 bg-slate-50 p-6">
            <h2 className="text-base font-bold text-ink">Compare for yourself</h2>
            {post.relatedComparisons && post.relatedComparisons.length > 0 && (
              <ul className="mt-3 space-y-2">
                {post.relatedComparisons.map((slug) => (
                  <li key={slug}>
                    <Link
                      href={`/compare/${slug}`}
                      className="text-sm font-medium text-brand-700 hover:underline"
                    >
                      {prettyComparison(slug)} →
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            {post.relatedCategory && (
              <Link
                href={`/${BRAND_TYPE_PATH[post.relatedCategory]}`}
                className="mt-4 inline-block text-sm font-medium text-brand-700 hover:underline"
              >
                See all {BRAND_TYPE_LABELS[post.relatedCategory].toLowerCase()} →
              </Link>
            )}
          </aside>
        )}

        <AdSlot slot="blog-foot" />
      </article>
    </Container>
  );
}
