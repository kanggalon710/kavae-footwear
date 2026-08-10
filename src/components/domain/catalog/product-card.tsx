'use client';

import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { formatRupiah, type Product } from '@/lib/catalog';
import { useCart } from '@/hooks/use-cart';

const SEMUA_UKURAN = [38, 39, 40, 41, 42, 43, 44, 45];

export function ProductCard({ produk, indeks }: { produk: Product; indeks: number }) {
  const openProductModal = useCart((s) => s.openProductModal);
  const ukuranKamu = useCart((s) => s.ukuranKamu);
  const kurangiGerak = useReducedMotion();

  const punyaUkuranKamu = ukuranKamu !== null && produk.ukuran.includes(ukuranKamu);
  const diskon = produk.hargaCoret
    ? Math.round((1 - produk.harga / produk.hargaCoret) * 100)
    : null;

  return (
    <motion.article
      layout
      initial={kurangiGerak ? false : { opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.5, delay: Math.min(indeks * 0.05, 0.3), ease: [0.16, 1, 0.3, 1] }}
      className="group flex flex-col"
    >
      <button
        onClick={() => openProductModal(produk)}
        className="relative block w-full overflow-hidden bg-surface text-left"
        aria-label={`Lihat detail ${produk.nama}`}
      >
        <div className="aspect-[4/5] overflow-hidden">
          <motion.img
            src={produk.gambar}
            alt={produk.nama}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover"
            whileHover={kurangiGerak ? undefined : { scale: 1.06 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          />
        </div>

        {/* Penanda sudut */}
        <span className="mono absolute left-0 top-0 bg-ink px-2 py-1 text-[10px] font-semibold tracking-widest text-bg">
          {produk.id}
        </span>

        {diskon && (
          <span className="mono absolute right-0 top-0 bg-accent px-2 py-1 text-[10px] font-semibold tracking-widest text-accent-ink">
            −{diskon}%
          </span>
        )}

        {produk.stok <= 12 && (
          <span className="mono absolute bottom-0 right-0 bg-danger px-2 py-1 text-[10px] font-semibold tracking-widest text-white">
            sisa {produk.stok}
          </span>
        )}

        {/* Rak ukuran, muncul saat kursor di atas kartu */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-full bg-bg/95 px-3 py-2.5 backdrop-blur-sm transition-transform duration-300 ease-out group-hover:translate-y-0 group-focus-within:translate-y-0">
          <div className="mb-1.5 flex items-center justify-between">
            <span className="mono text-[9px] uppercase tracking-widest text-ink-3">
              Ukuran tersedia
            </span>
            <span className="mono flex items-center gap-1 text-[9px] uppercase tracking-widest text-ink">
              Detail <ArrowUpRight className="h-2.5 w-2.5" />
            </span>
          </div>
          <div className="flex gap-px">
            {SEMUA_UKURAN.map((u) => {
              const ada = produk.ukuran.includes(u);
              const milikKamu = ukuranKamu === u;
              return (
                <span
                  key={u}
                  className={`mono flex-1 border-t-2 pt-1 text-center text-[10px] tabular-nums ${
                    milikKamu && ada
                      ? 'border-accent font-semibold text-accent-text'
                      : ada
                        ? 'border-ink-2 text-ink-2'
                        : 'border-line text-ink-3/40 line-through'
                  }`}
                >
                  {u}
                </span>
              );
            })}
          </div>
        </div>
      </button>

      {/* Keterangan */}
      <div className="mt-4 flex flex-1 flex-col">
        <div className="flex items-start justify-between gap-4">
          <h3 className="font-display text-lg font-bold uppercase leading-tight tracking-tight text-ink">
            {produk.nama}
          </h3>
          <div className="shrink-0 text-right">
            <span className="mono block text-[15px] font-semibold tabular-nums text-ink">
              {formatRupiah(produk.harga)}
            </span>
            {produk.hargaCoret && (
              <span className="mono block text-[11px] tabular-nums text-ink-3 line-through">
                {formatRupiah(produk.hargaCoret)}
              </span>
            )}
          </div>
        </div>

        <p className="mono mt-2 text-[11px] uppercase tracking-wider text-ink-3">
          {produk.bahan} · {produk.beratGram} g
        </p>

        <div className="mt-3 flex items-center gap-2 border-t border-line pt-3">
          {ukuranKamu === null ? (
            <span className="mono text-[11px] text-ink-3">{produk.bengkel}</span>
          ) : punyaUkuranKamu ? (
            <span className="mono flex items-center gap-1.5 text-[11px] text-ok">
              <span className="inline-block h-1.5 w-1.5 bg-ok" />
              Ukuran {ukuranKamu} ada
            </span>
          ) : (
            <span className="mono flex items-center gap-1.5 text-[11px] text-ink-3">
              <span className="inline-block h-1.5 w-1.5 bg-line-2" />
              Ukuran {ukuranKamu} sedang kosong
            </span>
          )}
        </div>
      </div>
    </motion.article>
  );
}
