/**
 * Serialisasi JSON-LD yang aman di dalam <script>: "<" diganti agar teks produk
 * seperti "</script>" tidak bisa menutup tag dan menyuntik HTML (stored XSS).
 */
export function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
