"use client";

import { useRouter } from "next/navigation";

/** Clears the admin session cookie and refreshes the page. */
export function LogoutButton() {
  const router = useRouter();

  async function onClick() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.refresh();
  }

  return (
    <button
      onClick={onClick}
      className="text-sm font-medium text-ink-muted hover:text-ink"
    >
      Sign out
    </button>
  );
}
