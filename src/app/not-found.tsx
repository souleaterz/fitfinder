import Link from "next/link";
import { Container } from "@/components/Container";

export default function NotFound() {
  return (
    <Container className="py-24 text-center">
      <p className="text-sm font-semibold uppercase tracking-wide text-brand-700">
        404
      </p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-ink">
        Page not found
      </h1>
      <p className="mt-3 text-ink-muted">
        We couldn&apos;t find that page. It may have moved, or the link may be
        incorrect.
      </p>
      <div className="mt-6 flex justify-center gap-3">
        <Link href="/" className="btn-primary">
          Back to home
        </Link>
        <Link href="/gyms" className="btn-secondary">
          Browse comparisons
        </Link>
      </div>
    </Container>
  );
}
