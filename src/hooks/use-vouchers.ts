'use client';

import { useEffect, useState } from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { penyimpananAman } from '@/lib/storage';
import { VOUCHER_AWAL, type Voucher } from '@/lib/voucher';

interface VoucherStore {
  items: Voucher[];
  tambah: (v: Voucher) => void;
  ubah: (kode: string, v: Voucher) => void;
  hapus: (kode: string) => void;
  /** Tambah hitungan pemakaian setelah voucher dipakai di pesanan. */
  catatPemakaian: (kode: string) => void;
  reset: () => void;
}

export const useVouchers = create<VoucherStore>()(
  persist(
    (set, get) => ({
      items: VOUCHER_AWAL,
      tambah: (v) => set({ items: [v, ...get().items] }),
      ubah: (kode, v) =>
        set({ items: get().items.map((x) => (x.kode === kode ? v : x)) }),
      hapus: (kode) => set({ items: get().items.filter((x) => x.kode !== kode) }),
      catatPemakaian: (kode) =>
        set({
          items: get().items.map((x) =>
            x.kode.toUpperCase() === kode.toUpperCase()
              ? { ...x, terpakai: x.terpakai + 1 }
              : x,
          ),
        }),
      reset: () => set({ items: VOUCHER_AWAL }),
    }),
    {
      name: 'kavae-voucher',
      storage: penyimpananAman<VoucherStore>(),
      skipHydration: true,
      version: 1,
    },
  ),
);

export function useVouchersHydrated(): boolean {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    useVouchers.persist.rehydrate();
    setHydrated(true);
  }, []);
  return hydrated;
}
