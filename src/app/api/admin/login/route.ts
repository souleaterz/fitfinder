import { NextResponse } from "next/server";
import { ADMIN_COOKIE } from "@/lib/admin";

/**
 * POST /api/admin/login
 * Body: { token }
 *
 * Validates the shared admin token and, on success, sets an httpOnly cookie so
 * the admin UI and admin API routes recognise the session.
 */
export async function POST(req: Request) {
  const adminToken = process.env.ADMIN_TOKEN;
  if (!adminToken) {
    return NextResponse.json(
      { error: "Admin access is not configured (ADMIN_TOKEN is unset)." },
      { status: 400 }
    );
  }

  const body = await req.json().catch(() => null);
  const provided = typeof body?.token === "string" ? body.token : "";

  if (provided !== adminToken) {
    return NextResponse.json({ error: "Incorrect token." }, { status: 401 });
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE, adminToken, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });
  return res;
}
