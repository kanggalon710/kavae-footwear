import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifikasiSesi, COOKIE_SESI } from "@/lib/auth";

/**
 * Jaga area /kelola. Tanpa sesi admin yang valid, arahkan ke /masuk sambil
 * mengingat tujuan awal agar bisa dilanjutkan setelah login.
 */
export async function middleware(req: NextRequest) {
  const token = req.cookies.get(COOKIE_SESI)?.value;
  if (await verifikasiSesi(token)) return NextResponse.next();

  const url = req.nextUrl.clone();
  url.pathname = "/masuk";
  url.searchParams.set("next", req.nextUrl.pathname);
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/kelola", "/kelola/:path*"],
};
