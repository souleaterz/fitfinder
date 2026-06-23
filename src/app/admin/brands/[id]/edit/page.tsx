import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/Container";
import { BrandForm } from "@/components/admin/BrandForm";
import { getBrandById } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function EditBrandPage({
  params,
}: {
  params: { id: string };
}) {
  const brand = await getBrandById(params.id);
  if (!brand) notFound();

  return (
    <Container className="max-w-4xl py-10">
      <nav className="text-sm text-ink-subtle">
        <Link href="/admin" className="hover:text-brand-700">
          Admin
        </Link>
        <span className="mx-2">/</span>
        <span className="text-ink-muted">Edit {brand.name}</span>
      </nav>
      <h1 className="mt-3 text-2xl font-bold text-ink">Edit {brand.name}</h1>
      <div className="mt-6">
        <BrandForm mode="edit" brand={brand} />
      </div>
    </Container>
  );
}
