/**
 * Auth panel kelola (admin toko).
 *
 * Sesi ditandatangani HMAC-SHA256 dan disimpan di cookie httpOnly, jadi tidak
 * bisa diubah dari sisi klien. Verifikasi berjalan di Edge (middleware) maupun
 * Node (route handler) karena hanya memakai Web Crypto + btoa/atob.
 *
 * Ini gerbang satu-pemilik (username dari env, hash kata sandi dari env). Untuk multi-akun +
 * OTP WhatsApp, lihat AUTH-PRD.md dan pindah ke Better-auth + database.
 */

export const COOKIE_SESI = "kavae_sesi";
const DURASI_MS = 1000 * 60 * 60 * 12; // 12 jam

const SECRET_MIN_PANJANG = 32;

/** Kunci tanda tangan sesi; null bila belum diatur atau terlalu pendek (tidak ada nilai bawaan). */
export function authSecret(): string | null {
  const s = process.env.KAVAE_AUTH_SECRET;
  return s && s.length >= SECRET_MIN_PANJANG ? s : null;
}
export function adminUser(): string {
  return process.env.KAVAE_ADMIN_USER || "admin";
}
/** Hash scrypt kata sandi admin (lihat scripts/hash-password.mjs); undefined bila belum diatur. */
export function adminPasswordHash(): string | undefined {
  return process.env.KAVAE_ADMIN_PASSWORD_HASH || undefined;
}

/**
 * Benar bila kredensial panel belum diatur di server (tanpa nilai bawaan).
 * Dipakai untuk memblokir login di semua mode dan memberi peringatan di panel.
 */
export function kredensialBelumDiatur(): boolean {
  return authSecret() === null || !adminPasswordHash();
}

export function diProduksi(): boolean {
  return process.env.NODE_ENV === "production";
}

const enc = new TextEncoder();

function b64url(bytes: ArrayBuffer | Uint8Array): string {
  const b = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let s = "";
  for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]!);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function b64urlToStr(str: string): string {
  const b64 = str.replace(/-/g, "+").replace(/_/g, "/");
  const pad = b64.length % 4 ? "=".repeat(4 - (b64.length % 4)) : "";
  return atob(b64 + pad);
}

async function hmac(secret: string, data: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(data));
  return b64url(sig);
}

/** Buat token sesi admin + masa berlaku (detik) untuk cookie. */
export async function buatSesi(): Promise<{ token: string; maxAge: number }> {
  const secret = authSecret();
  if (!secret) throw new Error("KAVAE_AUTH_SECRET belum diatur (minimal 32 karakter)");
  const payload = b64url(enc.encode(JSON.stringify({ role: "admin", exp: Date.now() + DURASI_MS })));
  const sig = await hmac(secret, payload);
  return { token: `${payload}.${sig}`, maxAge: Math.floor(DURASI_MS / 1000) };
}

/** True bila token valid tanda tangannya dan belum kedaluwarsa. */
export async function verifikasiSesi(token?: string | null): Promise<boolean> {
  if (!token) return false;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return false;
  const secret = authSecret();
  if (!secret) return false;
  const harusnya = await hmac(secret, payload);
  if (!samaAman(sig, harusnya)) return false;
  try {
    const obj = JSON.parse(b64urlToStr(payload)) as { role?: string; exp?: number };
    return obj.role === "admin" && typeof obj.exp === "number" && obj.exp > Date.now();
  } catch {
    return false;
  }
}

/** Bandingkan panjang-tetap supaya waktu banding tidak membocorkan kecocokan. */
export function samaAman(a: string, b: string): boolean {
  const pa = enc.encode(a);
  const pb = enc.encode(b);
  let beda = pa.length ^ pb.length;
  const n = Math.max(pa.length, pb.length);
  for (let i = 0; i < n; i++) beda |= (pa[i] ?? 0) ^ (pb[i] ?? 0);
  return beda === 0;
}

/** Cegah open-redirect: hanya izinkan tujuan di dalam area kelola. */
export function nextAman(next: string | null | undefined): string {
  return next && next.startsWith("/kelola") ? next : "/kelola";
}
