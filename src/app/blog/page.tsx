import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/Container";
import { getAllPosts } from "@/data/blog";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Guides — Choosing Gyms, Meal Prep & Fitness Apps",
  description:
    "Practical, jargon-free guides to help you choose a UK gym, meal prep service or fitness app.",
  path: "/blog",
});

export default function BlogIndexPage() {
  const posts = getAllPosts();

  return (
    <Container className="py-12">
      <header className="max-w-2xl">
        <h1 className="text-3xl font-extrabold tracking-tight text-ink">
          Guides
        </h1>
        <p className="mt-3 text-ink-muted">
          Straightforward advice on choosing gyms, meal prep services and
          fitness apps in the UK.
        </p>
      </header>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => (
          <article
            key={post.slug}
            className="flex h-full flex-col rounded-xl border border-slate-200 bg-white p-6"
          >
            <div className="text-xs font-medium text-ink-subtle">
              {new Date(post.date).toLocaleDateString("en-GB", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}{" "}
              · {post.readingTime}
            </div>
            <h2 className="mt-2 text-lg font-bold text-ink">
              <Link href={`/blog/${post.slug}`} className="hover:text-brand-700">
                {post.title}
              </Link>
            </h2>
            <p className="mt-2 line-clamp-4 text-sm text-ink-muted">
              {post.description}
            </p>
            <Link
              href={`/blog/${post.slug}`}
              className="mt-4 text-sm font-semibold text-brand-700 hover:underline"
            >
              Read guide →
            </Link>
          </article>
        ))}
      </div>
    </Container>
  );
}
