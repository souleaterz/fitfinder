import Link from "next/link";
import { Container } from "./Container";
import { CategoryNav } from "./CategoryNav";

/** Homepage hero: clear headline, sub-headline and a single primary action. */
export function Hero() {
  return (
    <section className="border-b border-slate-200 bg-gradient-to-b from-brand-50/70 to-white">
      <Container className="py-14 sm:py-20">
        <div className="max-w-2xl">
          <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            Compare UK Gyms &amp; Meal Prep Services
          </h1>
          <p className="mt-4 text-lg text-ink-muted">
            See prices, features, and differences at a glance.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/gyms" className="btn-primary">
              Start Comparing
            </Link>
            <Link href="/blog" className="btn-secondary">
              Read the guides
            </Link>
          </div>
          <div className="mt-8">
            <CategoryNav />
          </div>
        </div>
      </Container>
    </section>
  );
}
