import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

/**
 * Hash kata sandi admin (scrypt). Node-only: jangan impor dari middleware (Edge).
 *
 * Format simpan: `scrypt:N:r:p:saltHex:hashHex`. Pemisah sengaja ":" bukan "$"
 * karena Next/dotenv-expand membaca "$NAMA" di berkas .env sebagai variabel
 * dan akan merusak nilai hash.
 */
const N = 16384;
const R = 8;
const P = 1;
const KEYLEN = 64;

export function hashPassword(password: string): string {
  const salt = randomBytes(16);
  const hash = scryptSync(password, salt, KEYLEN, { N, r: R, p: P });
  return `scrypt:${N}:${R}:${P}:${salt.toString("hex")}:${hash.toString("hex")}`;
}

/** Bandingkan dengan timingSafeEqual; hash rusak atau kosong selalu ditolak. */
export function verifyPassword(password: string, stored: string | undefined): boolean {
  if (!stored) return false;
  const [scheme, n, r, p, saltHex, hashHex] = stored.split(":");
  if (scheme !== "scrypt" || !n || !r || !p || !saltHex || !hashHex) return false;
  const expected = Buffer.from(hashHex, "hex");
  if (expected.length === 0) return false;
  try {
    const actual = scryptSync(password, Buffer.from(saltHex, "hex"), expected.length, {
      N: Number(n),
      r: Number(r),
      p: Number(p),
    });
    return timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}
