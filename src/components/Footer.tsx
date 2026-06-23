import Link from "next/link";
import { Container } from "./Container";
import { SITE_NAME } from "@/lib/seo";

/** Site footer: navigation, an honest affiliate disclosure, and copyright. */
export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="mt-16 border-t border-slate-200 bg-slate-50">
      <Container className="py-10">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="text-base font-bold text-ink">{SITE_NAME}</div>
            <p className="mt-2 max-w-xs text-sm text-ink-muted">
              Clear, independent comparisons of UK gyms, meal prep services and
              fitness apps.
            </p>
          </div>
          <FooterColumn
            title="Compare"
            links={[
              { href: "/gyms", label: "Gyms" },
              { href: "/meal-prep", label: "Meal prep" },
              { href: "/apps", label: "Fitness apps" },
            ]}
          />
          <FooterColumn
            title="Learn"
            links={[
              { href: "/blog", label: "Guides" },
              { href: "/blog/best-cheap-gyms-uk", label: "Best cheap gyms" },
              {
                href: "/blog/best-high-protein-meal-prep-uk",
                label: "High-protein meal prep",
              },
            ]}
          />
          <FooterColumn
            title="Site"
            links={[
              { href: "/", label: "Home" },
              { href: "/sitemap.xml", label: "Sitemap" },
            ]}
          />
        </div>

        <div className="mt-10 border-t border-slate-200 pt-6 text-xs text-ink-subtle">
          <p>
            Some links on FitFinder are affiliate links. If you sign up through
            them we may earn a commission, at no extra cost to you. This never
            affects how we rank or describe a provider — comparisons are based on
            the data shown.
          </p>
          <p className="mt-3">
            © {year} {SITE_NAME}. Prices and features are indicative; always
            check the provider&apos;s website before purchasing.
          </p>
        </div>
      </Container>
    </footer>
  );
}

function FooterColumn({
  title,
  links,
}: {
  title: string;
  links: { href: string; label: string }[];
}) {
  return (
    <div>
      <div className="text-sm font-semibold text-ink">{title}</div>
      <ul className="mt-3 space-y-2">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="text-sm text-ink-muted transition-colors hover:text-brand-700"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
