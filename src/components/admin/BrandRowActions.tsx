"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

/** Edit link + delete button for a brand row in the admin table. */
export function BrandRowActions({
  id,
  name,
}: {
  id: string;
  name: string;
}) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);

  async function onDelete() {
    if (
      !window.confirm(
        `Delete "${name}"? This also removes any comparisons that use it.`
      )
    ) {
      return;
    }
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/brands/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        window.alert(data.error ?? "Delete failed.");
        return;
      }
      router.refresh();
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="flex items-center justify-end gap-3">
      <Link
        href={`/admin/brands/${id}/edit`}
        className="text-sm font-medium text-brand-700 hover:underline"
      >
        Edit
      </Link>
      <button
        onClick={onDelete}
        disabled={deleting}
        className="text-sm font-medium text-red-600 hover:underline disabled:opacity-50"
      >
        {deleting ? "Deleting…" : "Delete"}
      </button>
    </div>
  );
}
