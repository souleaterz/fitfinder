/**
 * Affiliate-link status checks for the admin dashboard.
 *
 * For each brand we report whether an affiliate link is set and whether it
 * actually resolves. Checks run in parallel with a short timeout so the admin
 * page stays responsive.
 *
 * Note on "unreachable": some sites block automated HEAD requests (returning a
 * connection reset or a 403). A 403/405 still counts as reachable (the server
 * responded); only a 404/410 or a network/timeout error is treated as a problem.
 */

export type AffiliateStatus = "ok" | "missing" | "broken" | "unreachable";

export async function checkAffiliateStatuses(
  brands: { id: string; affiliateLink: string | null }[]
): Promise<Map<string, AffiliateStatus>> {
  const results = await Promise.all(
    brands.map(async (b): Promise<[string, AffiliateStatus]> => {
      if (!b.affiliateLink) return [b.id, "missing"];
      try {
        const res = await fetch(b.affiliateLink, {
          method: "HEAD",
          redirect: "follow",
          signal: AbortSignal.timeout(4000),
        });
        if (res.status === 404 || res.status === 410) return [b.id, "broken"];
        return [b.id, "ok"];
      } catch {
        return [b.id, "unreachable"];
      }
    })
  );
  return new Map(results);
}

export function affiliateStatusLabel(status: AffiliateStatus | undefined): string {
  switch (status) {
    case "ok":
      return "Affiliate link set and reachable";
    case "broken":
      return "Affiliate link is broken (404/410)";
    case "unreachable":
      return "Affiliate link couldn't be reached (the site may block bots)";
    default:
      return "No affiliate link set";
  }
}
