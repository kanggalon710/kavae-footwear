import { NextResponse } from "next/server";
import {
  adminUser,
  adminPassword,
  buatSesi,
  samaAman,
  COOKIE_SESI,
  kredensialMasihBawaan,
  diProduksi,
} from "@/lib/auth";

/**
 * POST /api/auth/login  body: { username, password }
 * -> set cookie sesi httpOnly bila cocok.
 * SEAM: ganti pengecekan env ini dengan Better-auth + tabel users saat DB siap.
 */
export async function POST(req: Request) {
  // Jangan pernah tayang dengan sandi bawaan yang tertulis di dokumentasi.
  if (diProduksi() && kredensialMasihBawaan()) {
    return NextResponse.json(
      {
        ok: false,
        pesan:
          "Panel terkunci: KAVAE_AUTH_SECRET dan KAVAE_ADMIN_PASSWORD belum diatur di server.",
      },
      { status: 503 },
    );
  }

  let body: { username?: string; password?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, pesan: "Permintaan tidak valid" }, { status: 400 });
  }

  const username = typeof body.username === "string" ? body.username.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";

  // Selalu bandingkan keduanya agar waktu respons tidak membocorkan field mana yang salah.
  const userCocok = samaAman(username, adminUser());
  const passCocok = samaAman(password, adminPassword());

  if (!userCocok || !passCocok) {
    return NextResponse.json(
      { ok: false, pesan: "Username atau kata sandi salah" },
      { status: 401 },
    );
  }

  const { token, maxAge } = await buatSesi();
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE_SESI, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  });
  return res;
}
