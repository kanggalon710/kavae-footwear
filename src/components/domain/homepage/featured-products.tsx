'use client';

import React, { useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import { saringanKategori, type CategorySlug } from '@/lib/catalog';
import { ProductCard } from '@/components/domain/catalog/product-card';
import { SectionHead } from '@/components/shared/motion-primitives';
import { useCart } from '@/hooks/use-cart';
import { useProducts, useProductsHydrated } from '@/hooks/use-products';

export function FeaturedProducts() {
  const [kategori, setKategori] = useState<CategorySlug | 'semua'>('semua');
  const ukuranKamu = useCart((s) => s.ukuranKamu);
  // Katalog dibaca dari store yang bisa diedit lewat /kelola; rehydrate saat mount.
  useProductsHydrated();
  const produk = useProducts((s) => s.items);

  // Hanya kategori yang ada isinya; kategori baru muncul sendiri setelah diisi.
  const saringan = saringanKategori(produk);

  // Kalau kategori terpilih kehabisan produk (mis. dihapus admin), balik ke Semua.
  const kategoriAktif = saringan.some((s) => s.slug === kategori) ? kategori : 'semua';

  const daftar =
    kategoriAktif === 'semua'
      ? produk
      : produk.filter((p) => p.kategoriSlug === kategoriAktif);

  return (
    <section id="katalog" className="bagian">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-10">
        <SectionHead
          label={`Katalog · ${produk.length} model siap kirim`}
          judul={
            <>
              Yang ada
              <br />
              di rak hari ini
            </>
          }
          deskripsi="Setiap model dibuat serinya kecil. Kalau ukuranmu sudah tersimpan, kami tandai mana yang masih ada stoknya."
        />

        {/* Saringan kategori */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <LayoutGroup id="saringan">
            <div
              role="group"
              aria-label="Saring menurut kategori"
              className="no-scrollbar -mx-4 flex gap-1 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0"
            >
              {saringan.map((c) => {
                const aktif = kategoriAktif === c.slug;
                return (
                  <button
                    key={c.slug}
                    onClick={() => setKategori(c.slug)}
                    aria-pressed={aktif}
                    className="relative shrink-0 px-3.5 py-2"
                  >
                    {aktif && (
                      <motion.span
                        layoutId="saringan-aktif"
                        className="absolute inset-0 bg-ink"
                        transition={{ type: 'spring', stiffness: 400, damping: 34 }}
                      />
                    )}
                    <span
                      className={`mono relative flex items-center gap-1.5 text-[11px] uppercase tracking-widest transition-colors ${
                        aktif ? 'text-bg' : 'text-ink-3 hover:text-ink'
                      }`}
                    >
                      {c.label}
                      <span className={aktif ? 'text-accent' : 'text-ink-3/60'}>{c.jumlah}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </LayoutGroup>

          {ukuranKamu !== null && (
            <motion.span
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              className="mono flex items-center gap-2 border border-accent px-3 py-2 text-[11px] uppercase tracking-widest text-accent-text"
            >
              Menyaring untuk EUR {ukuranKamu}
            </motion.span>
          )}
        </div>

        {/* Kisi produk */}
        <motion.div
          layout
          className="mt-10 grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3"
        >
          <AnimatePresence mode="popLayout">
            {daftar.map((p, i) => (
              <ProductCard key={p.id} produk={p} indeks={i} />
            ))}
          </AnimatePresence>
        </motion.div>

        {daftar.length === 0 && (
          <p className="mono mt-10 border border-dashed border-line py-14 text-center text-[12px] uppercase tracking-widest text-ink-3">
            Belum ada produk di kategori ini
          </p>
        )}
      </div>
    </section>
  );
}
