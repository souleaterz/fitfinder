import { cookies } from "next/headers";

/**
 * Minimal admin protection.
 *
 * A single shared secret (ADMIN_TOKEN) guards the admin UI and the /api/admin/*
 * routes. This is deliberately simple — enough to keep the maintenance tools
 * private without standing up a full auth system. Swap in real auth (NextAuth,
 * Clerk, etc.) when the team grows.
 *
 * The token is accepted two ways:
 *   - `x-admin-token` request header (for API clients / scripts)
 *   - `admin_token` cookie (set by the admin login form)
 */

export const ADMIN_COOKIE = "admin_token";

/** Whether admin access is configured at all. If not, everything is locked. */
export function isAdminEnabled(): boolean {
  return Boolean(process.env.ADMIN_TOKEN);
}

/** Server-component check: is the current visitor authenticated for admin? */
export function isAdminAuthenticated(): boolean {
  const token = process.env.ADMIN_TOKEN;
  if (!token) return false;
  return cookies().get(ADMIN_COOKIE)?.value === token;
}

/**
 * Route-handler check. Accepts the token via header or cookie.
 * Returns true when the request is authorised.
 */
export function isAuthorizedAdminRequest(req: Request): boolean {
  const token = process.env.ADMIN_TOKEN;
  if (!token) return false;

  const header = req.headers.get("x-admin-token");
  if (header && header === token) return true;

  // Fall back to the cookie set by the admin UI.
  return cookies().get(ADMIN_COOKIE)?.value === token;
}
