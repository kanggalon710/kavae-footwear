'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { RefreshCw, Home, MessageCircle } from 'lucide-react';
import { waLink } from '@/lib/toko';

/**
 * Jaring pengaman terakhir. Kalau ada yang gagal di sisi klien, pembeli melihat
 * halaman ini — bukan layar kosong atau tumpukan error teknis.
 * Tombol "Muat ulang" juga membersihkan data tersimpan yang mungkin rusak.
 */
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Nanti diganti Sentry sesuai PRD; sementara cukup ke konsol.
    console.error('Kesalahan halaman:', error);
  }, [error]);

  function muatUlangBersih() {
    try {
      Object.keys(localStorage)
        .filter((k) => k.startsWith('kavae-'))
        .forEach((k) => {
          try {
            JSON.parse(localStorage.getItem(k) ?? '');
          } catch {
            localStorage.removeItem(k); // buang yang rusak saja
          }
        });
    } catch {
      /* penyimpanan diblokir; lanjut saja */
    }
    reset();
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-bg px-4 py-16">
      <div className="w-full max-w-md">
        <span className="mono block text-[11px] uppercase tracking-[0.2em] text-accent">
          Ada yang tersendat
        </span>
        <h1 className="mt-3 font-display text-4xl font-extrabold uppercase leading-none tracking-tight text-ink">
          Halaman gagal
          <br />
          dimuat
        </h1>
        <p className="mt-4 text-[14px] leading-relaxed text-ink-2">
          Bukan salah kamu. Coba muat ulang halaman ini. Kalau masih sama, hubungi kami lewat
          WhatsApp dan pesananmu tetap kami bantu proses manual.
        </p>

        {error.digest && (
          <p className="mono mt-4 border border-line bg-surface px-3 py-2 text-[10px] uppercase tracking-wider text-ink-3">
            Kode kesalahan: {error.digest}
          </p>
        )}

        <div className="mt-7 flex flex-col gap-2">
          <button
            onClick={muatUlangBersih}
            className="mono group relative flex items-center justify-center gap-2 overflow-hidden bg-ink px-5 py-3.5 text-[12px] font-semibold uppercase tracking-widest text-bg"
          >
            <span className="absolute inset-0 origin-bottom scale-y-0 bg-accent transition-transform duration-300 ease-out group-hover:scale-y-100" />
            <span className="relative flex items-center gap-2 transition-colors group-hover:text-accent-ink">
              <RefreshCw className="h-4 w-4" /> Muat ulang halaman
            </span>
          </button>

          <div className="flex gap-2">
            <Link
              href="/"
              className="mono flex flex-1 items-center justify-center gap-2 border border-line px-4 py-3 text-[11px] uppercase tracking-widest text-ink-2 transition-colors hover:border-ink hover:text-ink"
            >
              <Home className="h-3.5 w-3.5" /> Beranda
            </Link>
            <a
              href={waLink('Halo Kavae, situsnya error waktu saya buka.')}
              target="_blank"
              rel="noopener noreferrer"
              className="mono flex flex-1 items-center justify-center gap-2 border border-line px-4 py-3 text-[11px] uppercase tracking-widest text-ink-2 transition-colors hover:border-ok hover:text-ok"
            >
              <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
            </a>
          </div>
        </div>
      </div>
    </main>
  );
}
