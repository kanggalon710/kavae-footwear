'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Eye, EyeOff, Loader2, Lock } from 'lucide-react';

export function LoginForm({ next }: { next: string }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [lihat, setLihat] = useState(false);
  const [memuat, setMemuat] = useState(false);
  const [galat, setGalat] = useState('');

  async function masuk(e: React.FormEvent) {
    e.preventDefault();
    if (memuat) return;
    setMemuat(true);
    setGalat('');
    try {
      const r = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await r.json();
      if (r.ok && data.ok) {
        // Muat ulang penuh agar middleware membaca cookie sesi yang baru.
        window.location.assign(next);
        return;
      }
      setGalat(data.pesan ?? 'Gagal masuk');
      setMemuat(false);
    } catch {
      setGalat('Tidak bisa menghubungi server');
      setMemuat(false);
    }
  }

  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-2">
      {/* Panel kiri — suasana bengkel */}
      <div className="relative hidden overflow-hidden border-r border-line lg:block">
        <img
          src="/images/gen_workshop.jpg"
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a101c] via-[#0a101c]/60 to-[#0a101c]/30" />

        <div className="relative flex h-full flex-col justify-between p-10">
          <Link href="/" className="flex items-center gap-2.5">
            <img src="/icon.svg" alt="" width={34} height={34} />
            <span className="leading-none">
              <span className="block font-display text-lg font-extrabold uppercase tracking-tight text-white">
                Kavae
              </span>
              <span className="mono block text-[9px] uppercase tracking-[0.28em] text-white/60">
                Footwear · Garut
              </span>
            </span>
          </Link>

          <div>
            <span className="mono mb-4 block text-[11px] uppercase tracking-[0.2em] text-accent">
              Panel kelola
            </span>
            <p className="max-w-sm font-display text-3xl font-extrabold uppercase leading-[0.95] tracking-tight text-white">
              Ruang kerja untuk mengatur toko.
            </p>
            <p className="mt-4 max-w-sm text-[13px] leading-relaxed text-white/70">
              Kelola katalog, stok, dan voucher dari satu tempat. Masuk dulu untuk melanjutkan.
            </p>
          </div>

          {/* Motif penggaris */}
          <div className="flex h-8 items-end gap-[6px]" aria-hidden>
            {Array.from({ length: 28 }).map((_, i) => (
              <span
                key={i}
                className="block w-px bg-white/25"
                style={{ height: i % 5 === 0 ? '100%' : '45%' }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Panel kanan — form */}
      <div className="flex items-center justify-center bg-bg px-4 py-12 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-sm"
        >
          <Link
            href="/"
            className="mono mb-8 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-widest text-ink-3 transition-colors hover:text-ink"
          >
            <ArrowLeft className="h-3 w-3" /> Kembali ke toko
          </Link>

          <span className="mono flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-ink-3">
            <Lock className="h-3.5 w-3.5 text-accent" /> Khusus pemilik toko
          </span>
          <h1 className="mt-3 font-display text-4xl font-extrabold uppercase leading-none tracking-tight text-ink">
            Masuk
          </h1>

          <form onSubmit={masuk} className="mt-8 space-y-4">
            <label className="block">
              <span className="mono mb-1.5 block text-[10px] uppercase tracking-widest text-ink-3">
                Username
              </span>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                autoFocus
                placeholder="admin"
                className="mono w-full border border-line bg-surface px-3.5 py-3 text-[14px] text-ink outline-none focus:border-accent"
              />
            </label>

            <label className="block">
              <span className="mono mb-1.5 block text-[10px] uppercase tracking-widest text-ink-3">
                Kata sandi
              </span>
              <div className="relative">
                <input
                  type={lihat ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  className="mono w-full border border-line bg-surface px-3.5 py-3 pr-11 text-[14px] text-ink outline-none focus:border-accent"
                />
                <button
                  type="button"
                  onClick={() => setLihat((v) => !v)}
                  className="absolute right-0 top-0 flex h-full w-11 items-center justify-center text-ink-3 transition-colors hover:text-ink"
                  aria-label={lihat ? 'Sembunyikan sandi' : 'Lihat sandi'}
                >
                  {lihat ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </label>

            {galat && (
              <motion.p
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="mono border border-danger/40 bg-danger/5 px-3 py-2.5 text-[11px] uppercase tracking-wider text-danger"
              >
                {galat}
              </motion.p>
            )}

            <button
              type="submit"
              disabled={memuat}
              className="mono group relative flex w-full items-center justify-center gap-2 overflow-hidden bg-ink px-5 py-3.5 text-[12px] font-semibold uppercase tracking-widest text-bg disabled:opacity-70"
            >
              <span className="absolute inset-0 origin-bottom scale-y-0 bg-accent transition-transform duration-300 ease-out group-enabled:group-hover:scale-y-100" />
              <span className="relative flex items-center gap-2 transition-colors group-enabled:group-hover:text-accent-ink">
                {memuat ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                {memuat ? 'Memeriksa…' : 'Masuk ke panel'}
                {!memuat && <ArrowRight className="h-4 w-4" />}
              </span>
            </button>
          </form>

          <p className="mono mt-6 border-t border-line pt-4 text-[10px] leading-relaxed tracking-wider text-ink-3">
            Lupa kata sandi? Atur ulang lewat variabel <span className="text-ink">KAVAE_ADMIN_PASSWORD_HASH</span>{' '}
            di server. Halaman ini hanya untuk pengelola toko, bukan pembeli.
          </p>
        </motion.div>
      </div>
    </div>
  );
}
