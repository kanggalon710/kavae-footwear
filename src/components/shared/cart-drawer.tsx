'use client';

import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Link from 'next/link';
import { X, Trash2, Plus, Minus, ArrowRight } from 'lucide-react';
import { useCart, AMBANG_GRATIS_ONGKIR, ONGKIR_DASAR } from '@/hooks/use-cart';
import { formatRupiah } from '@/lib/catalog';

export function CartDrawer() {
  const { isOpen, closeCart, items, updateQuantity, removeItem } = useCart();

  const subtotal = items.reduce((n, i) => n + i.harga * i.jumlah, 0);
  const gratisOngkir = subtotal >= AMBANG_GRATIS_ONGKIR;
  const ongkir = gratisOngkir ? 0 : ONGKIR_DASAR;
  const kurang = Math.max(AMBANG_GRATIS_ONGKIR - subtotal, 0);
  const persen = Math.min((subtotal / AMBANG_GRATIS_ONGKIR) * 100, 100);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && closeCart();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [isOpen, closeCart]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[70]">
          <motion.div
            className="absolute inset-0 bg-black/65 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={closeCart}
          />

          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Keranjang belanja"
            className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col border-l border-line bg-bg"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 36 }}
          >
            {/* Kepala */}
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <div>
                <span className="mono block text-[10px] uppercase tracking-widest text-ink-3">
                  Keranjang
                </span>
                <h2 className="font-display text-xl font-extrabold uppercase tracking-tight text-ink">
                  {items.length === 0
                    ? 'Masih kosong'
                    : `${items.reduce((n, i) => n + i.jumlah, 0)} pasang`}
                </h2>
              </div>
              <button
                onClick={closeCart}
                className="p-2 text-ink-3 transition-colors hover:text-ink"
                aria-label="Tutup keranjang"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <>
                {/* Ambang gratis ongkir */}
                <div className="border-b border-line px-5 py-4">
                  <div className="flex items-baseline justify-between">
                    <span className="mono text-[11px] uppercase tracking-widest text-ink-3">
                      {gratisOngkir ? 'Ongkir gratis aktif' : `Kurang ${formatRupiah(kurang)}`}
                    </span>
                    <span className="mono text-[11px] tabular-nums text-ink-3">
                      {formatRupiah(AMBANG_GRATIS_ONGKIR)}
                    </span>
                  </div>
                  <div className="relative mt-2 h-6">
                    <div className="tick-rail absolute inset-x-0 bottom-0 h-3 opacity-60" />
                    <motion.div
                      className="absolute bottom-0 left-0 h-3 bg-accent"
                      animate={{ width: `${persen}%` }}
                      transition={{ type: 'spring', stiffness: 200, damping: 30 }}
                    />
                  </div>
                </div>

                {/* Daftar barang */}
                <div className="flex-1 overflow-y-auto">
                  {items.length === 0 ? (
                    <div className="flex h-full flex-col items-center justify-center gap-4 px-8 text-center">
                      <span className="mono text-[11px] uppercase tracking-widest text-ink-3">
                        Belum ada yang dipilih
                      </span>
                      <p className="text-[14px] leading-relaxed text-ink-2">
                        Ukur kaki dulu di halaman depan, nanti stok yang cocok kami tandai di
                        katalog.
                      </p>
                      <button
                        onClick={closeCart}
                        className="mono border border-ink px-4 py-2.5 text-[11px] uppercase tracking-widest text-ink transition-colors hover:bg-ink hover:text-bg"
                      >
                        Lihat katalog
                      </button>
                    </div>
                  ) : (
                    <ul>
                      <AnimatePresence initial={false}>
                        {items.map((item) => (
                          <motion.li
                            key={`${item.id}-${item.ukuran}`}
                            layout
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0, x: 40 }}
                            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                            className="overflow-hidden border-b border-line"
                          >
                            <div className="flex gap-4 p-5">
                              <img
                                src={item.gambar}
                                alt=""
                                className="h-24 w-20 shrink-0 object-cover"
                              />
                              <div className="flex min-w-0 flex-1 flex-col justify-between">
                                <div>
                                  <div className="flex items-start justify-between gap-3">
                                    <h4 className="font-display text-[15px] font-bold uppercase leading-tight tracking-tight text-ink">
                                      {item.nama}
                                    </h4>
                                    <button
                                      onClick={() => removeItem(item.id, item.ukuran)}
                                      className="shrink-0 p-1 text-ink-3 transition-colors hover:text-danger"
                                      aria-label={`Hapus ${item.nama}`}
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  </div>
                                  <span className="mono mt-1 block text-[10px] uppercase tracking-wider text-ink-3">
                                    EUR {item.ukuran} · {item.bengkel}
                                  </span>
                                </div>

                                <div className="mt-3 flex items-center justify-between">
                                  <div className="flex items-center border border-line">
                                    <button
                                      onClick={() => updateQuantity(item.id, item.ukuran, -1)}
                                      className="px-2 py-1.5 text-ink-3 transition-colors hover:text-ink"
                                      aria-label="Kurangi"
                                    >
                                      <Minus className="h-3 w-3" />
                                    </button>
                                    <span className="mono w-7 text-center text-[12px] tabular-nums text-ink">
                                      {item.jumlah}
                                    </span>
                                    <button
                                      onClick={() => updateQuantity(item.id, item.ukuran, 1)}
                                      className="px-2 py-1.5 text-ink-3 transition-colors hover:text-ink"
                                      aria-label="Tambah"
                                    >
                                      <Plus className="h-3 w-3" />
                                    </button>
                                  </div>
                                  <span className="mono text-[14px] font-semibold tabular-nums text-ink">
                                    {formatRupiah(item.harga * item.jumlah)}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </motion.li>
                        ))}
                      </AnimatePresence>
                    </ul>
                  )}
                </div>

                {/* Ringkasan */}
                {items.length > 0 && (
                  <div className="border-t border-line bg-surface px-5 py-5">
                    <dl className="mono space-y-2 text-[12px]">
                      <div className="flex justify-between text-ink-3">
                        <dt>Subtotal</dt>
                        <dd className="tabular-nums text-ink-2">{formatRupiah(subtotal)}</dd>
                      </div>
                      <div className="flex justify-between text-ink-3">
                        <dt>Ongkir (estimasi Garut → Jakarta)</dt>
                        <dd className={gratisOngkir ? 'text-ok' : 'tabular-nums text-ink-2'}>
                          {gratisOngkir ? 'Gratis' : formatRupiah(ongkir)}
                        </dd>
                      </div>
                      <div className="flex items-baseline justify-between border-t border-line pt-3 text-ink">
                        <dt className="text-[11px] uppercase tracking-widest">Total</dt>
                        <dd className="text-xl font-semibold tabular-nums">
                          {formatRupiah(subtotal + ongkir)}
                        </dd>
                      </div>
                    </dl>

                    <Link
                      href="/checkout"
                      onClick={closeCart}
                      className="group relative mt-4 flex w-full items-center justify-center gap-2 overflow-hidden bg-ink px-5 py-4 text-[12px] font-semibold uppercase tracking-[0.15em] text-bg"
                    >
                      <span className="absolute inset-0 origin-bottom scale-y-0 bg-accent transition-transform duration-300 ease-out group-hover:scale-y-100" />
                      <span className="relative flex items-center gap-2 transition-colors group-hover:text-accent-ink">
                        Lanjut ke checkout
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </span>
                    </Link>

                    <p className="mono mt-3 text-center text-[10px] uppercase tracking-widest text-ink-3">
                      Alamat · ongkir · voucher di langkah berikutnya
                    </p>
                  </div>
                )}
              </>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
