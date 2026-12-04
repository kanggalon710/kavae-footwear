import { NextResponse } from "next/server";
import {
  adminUser,
  adminPasswordHash,
  buatSesi,
  samaAman,
  COOKIE_SESI,
  kredensialBelumDiatur,
} from "@/lib/auth";
import { verifyPassword } from "@/lib/password";
import { catatGagal, detikTerkunci, ipKlien, resetGagal } from "@/lib/rate-limit";

/**
 * POST /api/auth/login  body: { username, password }
 * -> set cookie sesi httpOnly bila cocok.
 * SEAM: ganti pengecekan env ini dengan Better-auth + tabel users saat DB siap.
 */
export async function POST(req: Request) {
  // Tidak ada kredensial bawaan: tanpa env yang diatur, login selalu ditutup.
  if (kredensialBelumDiatur()) {
    return NextResponse.json(
      {
        ok: false,
        pesan:
          "Panel terkunci: KAVAE_AUTH_SECRET dan KAVAE_ADMIN_PASSWORD_HASH belum diatur di server.",
      },
      { status: 503 },
    );
  }

  // Batasi tebakan sandi per IP dan secara global (melindungi dari botnet IP berganti).
  const kunciIp = `ip:${ipKlien(req)}`;
  const KUNCI_GLOBAL = "global";
  const tunggu = Math.max(detikTerkunci(kunciIp), detikTerkunci(KUNCI_GLOBAL));
  if (tunggu > 0) {
    return NextResponse.json(
      { ok: false, pesan: "Terlalu banyak percobaan. Coba lagi nanti." },
      { status: 429, headers: { "Retry-After": String(tunggu) } },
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
  const passCocok = verifyPassword(password, adminPasswordHash());

  if (!userCocok || !passCocok) {
    catatGagal(kunciIp);
    catatGagal(KUNCI_GLOBAL);
    return NextResponse.json(
      { ok: false, pesan: "Username atau kata sandi salah" },
      { status: 401 },
    );
  }

  resetGagal(kunciIp);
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
