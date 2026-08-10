'use client';

import { useEffect, useState } from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { penyimpananAman } from '@/lib/storage';
import { KATALOG_AWAL, KODE_KATEGORI, type CategorySlug, type Product } from '@/lib/catalog';

interface ProductStore {
  items: Product[];
  tambah: (produk: Product) => void;
  ubah: (id: string, produk: Product) => void;
  hapus: (id: string) => void;
  gantiSemua: (items: Product[]) => void;
  /** Kurangi stok & tambah terjual setelah pesanan dibuat. */
  catatPenjualan: (terjual: { id: string; jumlah: number }[]) => void;
  reset: () => void;
}

/**
 * Katalog yang bisa diedit pemilik toko, tersimpan di localStorage.
 * skipHydration: true supaya render server dan render pertama klien sama-sama
 * memakai KATALOG_AWAL — data tersimpan baru dimuat setelah komponen mount,
 * jadi tidak ada hydration mismatch.
 */
export const useProducts = create<ProductStore>()(
  persist(
    (set, get) => ({
      items: KATALOG_AWAL,

      tambah: (produk) => set({ items: [produk, ...get().items] }),

      ubah: (id, produk) =>
        set({ items: get().items.map((p) => (p.id === id ? produk : p)) }),

      hapus: (id) => set({ items: get().items.filter((p) => p.id !== id) }),

      gantiSemua: (items) => set({ items }),

      catatPenjualan: (terjual) =>
        set({
          items: get().items.map((p) => {
            const baris = terjual.find((t) => t.id === p.id);
            if (!baris) return p;
            return {
              ...p,
              stok: Math.max(0, p.stok - baris.jumlah),
              terjual: p.terjual + baris.jumlah,
            };
          }),
        }),

      reset: () => set({ items: KATALOG_AWAL }),
    }),
    {
      name: 'kavae-katalog',
      storage: penyimpananAman<ProductStore>(),
      skipHydration: true,
      version: 1,
    },
  ),
);

/** Muat data tersimpan setelah mount, dan tandai kapan sudah siap. */
export function useProductsHydrated(): boolean {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    useProducts.persist.rehydrate();
    setHydrated(true);
  }, []);
  return hydrated;
}

/**
 * ID unik untuk produk baru, mis. SND-07. Nomor urut terbesar untuk awalan
 * kategori itu ditambah satu, jadi tidak bentrok walau ada yang dihapus.
 */
export function buatIdProduk(kategoriSlug: CategorySlug, items: Product[]): string {
  const awalan = KODE_KATEGORI[kategoriSlug] ?? 'PRD';
  const tertinggi = items
    .map((p) => {
      const cocok = p.id.match(new RegExp(`^${awalan}-(\\d+)$`));
      return cocok ? parseInt(cocok[1]!, 10) : 0;
    })
    .reduce((maks, n) => Math.max(maks, n), 0);
  return `${awalan}-${String(tertinggi + 1).padStart(2, '0')}`;
}
