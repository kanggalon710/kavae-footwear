'use client';

import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, ShoppingBag, MessageCircle, Ruler } from 'lucide-react';
import { useCart } from '@/hooks/use-cart';
import { formatRupiah } from '@/lib/catalog';
import { waLink } from '@/lib/toko';

const SEMUA_UKURAN = [38, 39, 40, 41, 42, 43, 44, 45];

export function ProductModal() {
  const produk = useCart((s) => s.produkAktif);
  const closeProductModal = useCart((s) => s.closeProductModal);
  const addItem = useCart((s) => s.addItem);
  const ukuranKamu = useCart((s) => s.ukuranKamu);

  const [ukuran, setUkuran] = useState<number | null>(null);
  const [peringatan, setPeringatan] = useState(false);

  // Pra-pilih ukuran hasil pengukuran kalau stoknya ada.
  useEffect(() => {
    if (!produk) {
      setUkuran(null);
      setPeringatan(false);
      return;
    }
    setUkuran(ukuranKamu && produk.ukuran.includes(ukuranKamu) ? ukuranKamu : null);
  }, [produk, ukuranKamu]);

  useEffect(() => {
    if (!produk) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && closeProductModal();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [produk, closeProductModal]);

  function tambah() {
    if (!produk) return;
    if (ukuran === null) {
      setPeringatan(true);
      return;
    }
    addItem({
      id: produk.id,
      nama: produk.nama,
      harga: produk.harga,
      ukuran,
      gambar: produk.gambar,
      bengkel: produk.bengkel,
    });
    closeProductModal();
  }

  const diskon =
    produk?.hargaCoret ? Math.round((1 - produk.harga / produk.hargaCoret) * 100) : null;

  return (
    <AnimatePresence>
      {produk && (
        <div className="fixed inset-0 z-[65] flex items-center justify-center p-3 sm:p-6">
          <motion.div
            className="absolute inset-0 bg-black/70 backdrop-blur-[3px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={closeProductModal}
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={produk.nama}
            className="relative z-10 grid max-h-[92vh] w-full max-w-4xl grid-cols-1 overflow-y-auto border border-line bg-bg md:grid-cols-2"
            initial={{ opacity: 0, y: 30, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.99 }}
            transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
          >
            <button
              onClick={closeProductModal}
              className="absolute right-3 top-3 z-20 bg-bg/90 p-2 text-ink-2 backdrop-blur transition-colors hover:text-ink"
              aria-label="Tutup"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Foto */}
            <div className="relative aspect-square overflow-hidden bg-surface md:aspect-auto">
              <motion.img
                src={produk.gambar}
                alt={produk.nama}
                className="h-full w-full object-cover"
                initial={{ scale: 1.08 }}
                animate={{ scale: 1 }}
                transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
              />
              <span className="mono absolute left-0 top-0 bg-ink px-2.5 py-1.5 text-[10px] font-semibold tracking-widest text-bg">
                {produk.id}
              </span>
              {diskon && (
                <span className="mono absolute bottom-0 left-0 bg-accent px-2.5 py-1.5 text-[10px] font-semibold tracking-widest text-accent-ink">
                  −{diskon}%
                </span>
              )}
            </div>

            {/* Rincian */}
            <div className="flex flex-col gap-5 p-5 sm:p-7">
              <div>
                <span className="mono block text-[11px] uppercase tracking-widest text-ink-3">
                  {produk.kategori} · {produk.bengkel}
                </span>
                <h3 className="mt-2 font-display text-3xl font-extrabold uppercase leading-none tracking-tight text-ink">
                  {produk.nama}
                </h3>
                <div className="mt-3 flex items-baseline gap-3">
                  <span className="mono text-2xl font-semibold tabular-nums text-ink">
                    {formatRupiah(produk.harga)}
                  </span>
                  {produk.hargaCoret && (
                    <span className="mono text-[13px] tabular-nums text-ink-3 line-through">
                      {formatRupiah(produk.hargaCoret)}
                    </span>
                  )}
                </div>
              </div>

              <p className="text-[14px] leading-relaxed text-ink-2">{produk.ringkasan}</p>

              {/* Lembar spesifikasi */}
              <dl className="mono grid grid-cols-2 gap-x-5 gap-y-2.5 border-y border-line py-4 text-[11px]">
                {[
                  ['Bahan', produk.bahan],
                  ['Konstruksi', produk.konstruksi],
                  ['Berat', `${produk.beratGram} g / pasang`],
                  ['Terjual', `${produk.terjual} pasang`],
                  ['Nilai', `${produk.rating.toFixed(1).replace('.', ',')} dari ${produk.jumlahUlasan} ulasan`],
                  ['Stok', `${produk.stok} pasang`],
                ].map(([k, v]) => (
                  <div key={k}>
                    <dt className="uppercase tracking-widest text-ink-3">{k}</dt>
                    <dd className="mt-0.5 text-ink-2">{v}</dd>
                  </div>
                ))}
              </dl>

              {/* Pilih ukuran */}
              <div>
                <div className="mb-2.5 flex items-center justify-between">
                  <span className="mono text-[11px] uppercase tracking-widest text-ink-3">
                    Pilih ukuran (EUR)
                  </span>
                  {ukuranKamu && (
                    <span className="mono flex items-center gap-1.5 text-[11px] text-accent-text">
                      <Ruler className="h-3 w-3" />
                      Ukuran kamu {ukuranKamu}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-8 gap-1">
                  {SEMUA_UKURAN.map((u) => {
                    const ada = produk.ukuran.includes(u);
                    const dipilih = ukuran === u;
                    return (
                      <button
                        key={u}
                        disabled={!ada}
                        onClick={() => {
                          setUkuran(u);
                          setPeringatan(false);
                        }}
                        className={`relative py-2.5 text-center ${
                          ada ? '' : 'cursor-not-allowed'
                        }`}
                        aria-label={ada ? `Ukuran ${u}` : `Ukuran ${u} habis`}
                      >
                        {dipilih && (
                          <motion.span
                            layoutId="ukuran-terpilih"
                            className="absolute inset-0 bg-ink"
                            transition={{ type: 'spring', stiffness: 480, damping: 34 }}
                          />
                        )}
                        <span
                          className={`mono relative block text-[12px] tabular-nums ${
                            dipilih
                              ? 'text-bg'
                              : ada
                                ? 'text-ink-2'
                                : 'text-ink-3/40 line-through'
                          }`}
                        >
                          {u}
                        </span>
                        {!dipilih && (
                          <span
                            className="absolute inset-0 border"
                            style={{
                              borderColor:
                                ukuranKamu === u && ada ? 'var(--accent)' : 'var(--line)',
                            }}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>

                <AnimatePresence>
                  {peringatan && (
                    <motion.p
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="mono mt-2 text-[11px] uppercase tracking-wider text-danger"
                    >
                      Pilih ukuran dulu sebelum menambahkan
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>

              {/* Aksi */}
              <div className="mt-auto flex gap-2 pt-1">
                <button
                  onClick={tambah}
                  className="group relative flex flex-1 items-center justify-center gap-2 overflow-hidden bg-ink px-5 py-4 text-[12px] font-semibold uppercase tracking-[0.15em] text-bg"
                >
                  <span className="absolute inset-0 origin-bottom scale-y-0 bg-accent transition-transform duration-300 ease-out group-hover:scale-y-100" />
                  <span className="relative flex items-center gap-2 transition-colors group-hover:text-accent-ink">
                    <ShoppingBag className="h-4 w-4" />
                    Masukkan keranjang
                  </span>
                </button>
                <a
                  href={waLink(
                    `Halo Kavae, saya mau tanya ${produk.nama}${ukuran ? ` ukuran ${ukuran}` : ''}.`,
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center border border-line px-4 text-ink-2 transition-colors hover:border-ok hover:text-ok"
                  aria-label="Tanya lewat WhatsApp"
                >
                  <MessageCircle className="h-5 w-5" />
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
