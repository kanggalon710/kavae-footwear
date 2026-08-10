'use client';

import { useEffect, useState } from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { penyimpananAman } from '@/lib/storage';
import type { Order, StatusOrder } from '@/lib/order';

interface OrderStore {
  items: Order[];
  simpan: (order: Order) => void;
  ubahStatus: (nomor: string, status: StatusOrder) => void;
  hapus: (nomor: string) => void;
}

export const useOrders = create<OrderStore>()(
  persist(
    (set, get) => ({
      items: [],
      simpan: (order) => set({ items: [order, ...get().items] }),
      ubahStatus: (nomor, status) =>
        set({
          items: get().items.map((o) => (o.nomor === nomor ? { ...o, status } : o)),
        }),
      hapus: (nomor) => set({ items: get().items.filter((o) => o.nomor !== nomor) }),
    }),
    {
      name: 'kavae-order',
      storage: penyimpananAman<OrderStore>(),
      skipHydration: true,
      version: 1,
    },
  ),
);

export function useOrdersHydrated(): boolean {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    useOrders.persist.rehydrate();
    setHydrated(true);
  }, []);
  return hydrated;
}
