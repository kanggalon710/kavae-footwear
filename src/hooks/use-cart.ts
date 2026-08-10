'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { penyimpananAman, pindahkanKunci } from '@/lib/storage';
import type { Product } from '@/lib/catalog';

// Nama merek pernah berubah; bawa isi keranjang lama sekali jalan.
pindahkanKunci('disapatuan-keranjang', 'kavae-keranjang');

export interface CartItem {
  id: string;
  nama: string;
  harga: number;
  ukuran: number;
  gambar: string;
  bengkel: string;
  jumlah: number;
}

interface CartStore {
  items: CartItem[];
  isOpen: boolean;
  produkAktif: Product | null;
  /** Hasil pengukuran kaki dari penggaris di hero, dipakai untuk pra-pilih ukuran. */
  ukuranKamu: number | null;

  openCart: () => void;
  closeCart: () => void;
  addItem: (item: Omit<CartItem, 'jumlah'> & { jumlah?: number }) => void;
  removeItem: (id: string, ukuran: number) => void;
  updateQuantity: (id: string, ukuran: number, delta: number) => void;
  clearCart: () => void;
  openProductModal: (produk: Product) => void;
  closeProductModal: () => void;
  setUkuranKamu: (ukuran: number) => void;
  getTotalCount: () => number;
  getTotalPrice: () => number;
}

export const AMBANG_GRATIS_ONGKIR = 300000;
export const ONGKIR_DASAR = 22000;

export const useCart = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      produkAktif: null,
      ukuranKamu: null,

      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),

      addItem: (baru) => {
        const { items } = get();
        const idx = items.findIndex((i) => i.id === baru.id && i.ukuran === baru.ukuran);

        if (idx > -1) {
          const salinan = items.slice();
          const target = salinan[idx];
          if (target) {
            salinan[idx] = { ...target, jumlah: target.jumlah + (baru.jumlah ?? 1) };
          }
          set({ items: salinan, isOpen: true });
          return;
        }

        set({
          items: [...items, { ...baru, jumlah: baru.jumlah ?? 1 }],
          isOpen: true,
        });
      },

      removeItem: (id, ukuran) =>
        set((state) => ({
          items: state.items.filter((i) => !(i.id === id && i.ukuran === ukuran)),
        })),

      updateQuantity: (id, ukuran, delta) =>
        set((state) => ({
          items: state.items.flatMap((i) => {
            if (i.id !== id || i.ukuran !== ukuran) return [i];
            const jumlah = i.jumlah + delta;
            return jumlah > 0 ? [{ ...i, jumlah }] : [];
          }),
        })),

      clearCart: () => set({ items: [] }),

      openProductModal: (produk) => set({ produkAktif: produk }),
      closeProductModal: () => set({ produkAktif: null }),

      setUkuranKamu: (ukuran) => set({ ukuranKamu: ukuran }),

      getTotalCount: () => get().items.reduce((n, i) => n + i.jumlah, 0),
      getTotalPrice: () => get().items.reduce((n, i) => n + i.harga * i.jumlah, 0),
    }),
    {
      name: 'kavae-keranjang',
      storage: penyimpananAman<CartStore>(),
      partialize: (state) => ({ items: state.items, ukuranKamu: state.ukuranKamu }) as CartStore,
    },
  ),
);
