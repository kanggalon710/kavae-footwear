'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { LogOut, Store, Loader2 } from 'lucide-react';

export function AdminBar() {
  const [keluar, setKeluar] = useState(false);

  async function logout() {
    if (keluar) return;
    setKeluar(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch {
      /* abaikan; tetap arahkan ke login */
    }
    window.location.assign('/masuk');
  }

  return (
    <div className="sticky top-0 z-30 border-b border-line bg-bg/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between px-4 py-2.5 sm:px-6 lg:px-10">
        <div className="flex items-center gap-2.5">
          <img src="/icon.svg" alt="" width={22} height={22} />
          <span className="mono text-[11px] uppercase tracking-[0.2em] text-ink">
            Panel Kelola
          </span>
          <span className="mono hidden items-center gap-1.5 border border-line px-2 py-0.5 text-[9px] uppercase tracking-widest text-accent-text sm:inline-flex">
            Admin
          </span>
        </div>

        <div className="flex items-center gap-1">
          <Link
            href="/"
            className="mono flex items-center gap-1.5 px-3 py-2 text-[10px] uppercase tracking-widest text-ink-3 transition-colors hover:text-ink"
          >
            <Store className="h-3.5 w-3.5" /> Lihat toko
          </Link>
          <button
            onClick={logout}
            disabled={keluar}
            className="mono flex items-center gap-1.5 border border-line px-3 py-2 text-[10px] uppercase tracking-widest text-ink-2 transition-colors hover:border-danger hover:text-danger disabled:opacity-60"
          >
            {keluar ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <LogOut className="h-3.5 w-3.5" />}
            Keluar
          </button>
        </div>
      </div>
    </div>
  );
}
