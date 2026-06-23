import Link from "next/link";
import { Container } from "@/components/Container";
import { BrandForm } from "@/components/admin/BrandForm";

export const dynamic = "force-dynamic";

export default function NewBrandPage() {
  return (
    <Container className="max-w-4xl py-10">
      <nav className="text-sm text-ink-subtle">
        <Link href="/admin" className="hover:text-brand-700">
          Admin
        </Link>
        <span className="mx-2">/</span>
        <span className="text-ink-muted">New brand</span>
      </nav>
      <h1 className="mt-3 text-2xl font-bold text-ink">Add a brand</h1>
      <p className="mt-1 text-sm text-ink-muted">
        Fill in the details. The structured fields are JSON and validated on
        save.
      </p>
      <div className="mt-6">
        <BrandForm mode="create" />
      </div>
    </Container>
  );
}
