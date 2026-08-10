import { NextResponse } from "next/server";
import { COOKIE_SESI } from "@/lib/auth";

/** POST /api/auth/logout -> hapus cookie sesi. */
export async function POST() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE_SESI, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return res;
}
