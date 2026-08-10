'use client';

import { useEffect, useState } from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { penyimpananAman } from '@/lib/storage';

export interface FormAlamat {
  nama: string;
  telepon: string;
  provinsi: string;
  kotaId: string;
  kecamatan: string;
  kelurahan: string;
  alamatLengkap: string;
  kodePos: string;
  catatan: string;
}

export const ALAMAT_KOSONG: FormAlamat = {
  nama: '',
  telepon: '',
  provinsi: '',
  kotaId: '',
  kecamatan: '',
  kelurahan: '',
  alamatLengkap: '',
  kodePos: '',
  catatan: '',
};

interface CheckoutStore {
  alamat: FormAlamat;
  setAlamat: (a: Partial<FormAlamat>) => void;
  resetAlamat: () => void;
}

/** Alamat disimpan agar pembeli tak mengetik ulang saat pesan lagi. */
export const useCheckout = create<CheckoutStore>()(
  persist(
    (set, get) => ({
      alamat: ALAMAT_KOSONG,
      setAlamat: (a) => set({ alamat: { ...get().alamat, ...a } }),
      resetAlamat: () => set({ alamat: ALAMAT_KOSONG }),
    }),
    {
      name: 'kavae-checkout',
      storage: penyimpananAman<CheckoutStore>(),
      skipHydration: true,
      version: 1,
    },
  ),
);

export function useCheckoutHydrated(): boolean {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    useCheckout.persist.rehydrate();
    setHydrated(true);
  }, []);
  return hydrated;
}
