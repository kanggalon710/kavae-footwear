import type { Metadata } from "next";
import Link from "next/link";
import { Home, Search } from "lucide-react";

export const metadata: Metadata = {
  title: "Halaman tidak ditemukan",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-bg px-4 py-16">
      <div className="w-full max-w-md">
        {/* Motif penggaris: angka yang tidak ketemu */}
        <div className="mb-6 flex h-10 items-end gap-[6px]" aria-hidden>
          {Array.from({ length: 30 }).map((_, i) => (
            <span
              key={i}
              className="block w-px bg-line-2"
              style={{ height: i % 5 === 0 ? "100%" : "42%" }}
            />
          ))}
        </div>

        <span className="mono block text-[11px] uppercase tracking-[0.2em] text-ink-3">
          Error 404
        </span>
        <h1 className="mt-3 font-display text-4xl font-extrabold uppercase leading-none tracking-tight text-ink">
          Halaman ini
          <br />
          tidak ada
        </h1>
        <p className="mt-4 text-[14px] leading-relaxed text-ink-2">
          Mungkin tautannya salah ketik, atau halamannya sudah dipindah. Katalog kami tetap
          terbuka.
        </p>

        <div className="mt-7 flex flex-col gap-2 sm:flex-row">
          <Link
            href="/"
            className="mono group relative flex flex-1 items-center justify-center gap-2 overflow-hidden bg-ink px-5 py-3.5 text-[12px] font-semibold uppercase tracking-widest text-bg"
          >
            <span className="absolute inset-0 origin-bottom scale-y-0 bg-accent transition-transform duration-300 ease-out group-hover:scale-y-100" />
            <span className="relative flex items-center gap-2 transition-colors group-hover:text-accent-ink">
              <Home className="h-4 w-4" /> Beranda
            </span>
          </Link>
          <Link
            href="/#katalog"
            className="mono flex flex-1 items-center justify-center gap-2 border border-line px-5 py-3.5 text-[11px] uppercase tracking-widest text-ink-2 transition-colors hover:border-ink hover:text-ink"
          >
            <Search className="h-3.5 w-3.5" /> Lihat katalog
          </Link>
        </div>
      </div>
    </main>
  );
}
