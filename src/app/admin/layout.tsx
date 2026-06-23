import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/Container";
import { isAdminAuthenticated, isAdminEnabled } from "@/lib/admin";
import { AdminLogin } from "@/components/admin/AdminLogin";
import { LogoutButton } from "@/components/admin/LogoutButton";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

// Admin always reflects live data and the current session.
export const dynamic = "force-dynamic";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!isAdminEnabled()) {
    return (
      <Container className="max-w-lg py-20">
        <h1 className="text-2xl font-bold text-ink">Admin is disabled</h1>
        <p className="mt-3 text-ink-muted">
          Set the <code>ADMIN_TOKEN</code> environment variable to enable the
          admin tools, then reload this page.
        </p>
      </Container>
    );
  }

  if (!isAdminAuthenticated()) {
    return <AdminLogin />;
  }

  return (
    <div>
      <div className="border-b border-slate-200 bg-slate-50">
        <Container className="flex h-14 items-center justify-between">
          <div className="flex items-center gap-5">
            <Link href="/admin" className="font-bold text-ink">
              FitFinder Admin
            </Link>
            <Link
              href="/admin/brands/new"
              className="text-sm font-medium text-brand-700 hover:underline"
            >
              + New brand
            </Link>
            <Link
              href="/"
              className="text-sm font-medium text-ink-muted hover:text-ink"
            >
              View site
            </Link>
          </div>
          <LogoutButton />
        </Container>
      </div>
      {children}
    </div>
  );
}
