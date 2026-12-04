/**
 * Pembatas percobaan login (memori proses). Cukup untuk satu proses Node di
 * cPanel; bila nanti ada banyak proses, pindahkan ke database/Redis.
 */
type Entry = { count: number; resetAt: number };

export const LOGIN_MAX_GAGAL = 5;
export const LOGIN_JENDELA_MS = 15 * 60 * 1000;

const store = new Map<string, Entry>();

function bersihkan(now: number) {
  if (store.size < 1000) return;
  for (const [k, v] of store) if (v.resetAt <= now) store.delete(k);
}

/** Sisa detik terkunci untuk kunci ini, atau 0 bila masih boleh mencoba. */
export function detikTerkunci(key: string, now = Date.now()): number {
  const e = store.get(key);
  if (!e || e.resetAt <= now) return 0;
  return e.count >= LOGIN_MAX_GAGAL ? Math.ceil((e.resetAt - now) / 1000) : 0;
}

export function catatGagal(key: string, now = Date.now()): void {
  bersihkan(now);
  const e = store.get(key);
  if (!e || e.resetAt <= now) store.set(key, { count: 1, resetAt: now + LOGIN_JENDELA_MS });
  else e.count += 1;
}

export function resetGagal(key: string): void {
  store.delete(key);
}

/** IP klien dari header proxy (Passenger/nginx); "unknown" bila tidak ada. */
export function ipKlien(req: Request): string {
  const xff = req.headers.get("x-forwarded-for");
  return xff?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
}
