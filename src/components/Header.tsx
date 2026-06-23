import Link from "next/link";
import { Container } from "./Container";
import { Logo } from "./Logo";
import { SITE_NAME } from "@/lib/seo";

const NAV_LINKS = [
  { href: "/gyms", label: "Gyms" },
  { href: "/meal-prep", label: "Meal Prep" },
  { href: "/apps", label: "Fitness Apps" },
  { href: "/blog", label: "Guides" },
];

/** Site header with the wordmark and primary navigation. */
export function Header() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <Container className="flex h-16 items-center justify-between gap-4">
        <Link
          href="/"
          className="flex items-center"
          aria-label={`${SITE_NAME} home`}
        >
          <Logo />
        </Link>

        <nav aria-label="Primary" className="flex items-center gap-1 sm:gap-2">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-md px-2.5 py-2 text-sm font-medium text-ink-muted transition-colors hover:bg-slate-100 hover:text-ink sm:px-3"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </Container>
    </header>
  );
}
