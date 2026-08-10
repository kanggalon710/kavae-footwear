'use client';

import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Plus,
  Pencil,
  Trash2,
  RotateCcw,
  Download,
  Upload,
  Check,
  Eye,
} from 'lucide-react';
import Link from 'next/link';
import { useProducts, useProductsHydrated } from '@/hooks/use-products';
import { formatRupiah, type Product } from '@/lib/catalog';
import { ProductForm } from './product-form';

export function ProductManager() {
  const hydrated = useProductsHydrated();
  const items = useProducts((s) => s.items);
  const tambah = useProducts((s) => s.tambah);
  const ubah = useProducts((s) => s.ubah);
  const hapus = useProducts((s) => s.hapus);
  const reset = useProducts((s) => s.reset);
  const gantiSemua = useProducts((s) => s.gantiSemua);

  const [form, setForm] = useState<{ buka: boolean; produk: Product | null }>({
    buka: false,
    produk: null,
  });
  const [konfirmasiHapus, setKonfirmasiHapus] = useState<string | null>(null);
  const [imporTerbuka, setImporTerbuka] = useState(false);
  const [pesan, setPesan] = useState<string | null>(null);

  const nilaiKatalog = useMemo(
    () => items.reduce((n, p) => n + p.harga * p.stok, 0),
    [items],
  );

  function beri(pesanBaru: string) {
    setPesan(pesanBaru);
    window.setTimeout(() => setPesan(null), 2600);
  }

  function simpan(p: Product, mode: 'tambah' | 'ubah') {
    if (mode === 'tambah') {
      tambah(p);
      beri(`Produk ${p.nama} ditambahkan`);
    } else {
      ubah(p.id, p);
      beri(`Produk ${p.nama} diperbarui`);
    }
    setForm({ buka: false, produk: null });
  }

  function ekspor() {
    const data = JSON.stringify(items, null, 2);
    // Unduh berkas + coba salin ke papan klip.
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'katalog-kavae.json';
    a.click();
    URL.revokeObjectURL(url);
    navigator.clipboard?.writeText(data).catch(() => {});
    beri('Katalog diekspor (katalog-kavae.json)');
  }

  return (
    <div>
      {/* Kepala */}
      <div className="flex flex-col gap-4 border-b border-line pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-extrabold uppercase tracking-tight text-ink sm:text-4xl">
            Kelola katalog
          </h1>
          <p className="mt-2 max-w-lg text-[14px] leading-relaxed text-ink-2">
            Tambah, ubah, atau hapus produk. Perubahan langsung tampil di halaman toko.
          </p>
        </div>
        <button
          onClick={() => setForm({ buka: true, produk: null })}
          className="mono group relative flex items-center justify-center gap-2 overflow-hidden bg-ink px-5 py-3.5 text-[11px] font-semibold uppercase tracking-widest text-bg"
        >
          <span className="absolute inset-0 origin-bottom scale-y-0 bg-accent transition-transform duration-300 ease-out group-hover:scale-y-100" />
          <span className="relative flex items-center gap-2 transition-colors group-hover:text-accent-ink">
            <Plus className="h-4 w-4" />
            Tambah produk
          </span>
        </button>
      </div>

      {/* Catatan penyimpanan lokal */}
      <div className="mt-5 flex items-start gap-3 border border-line bg-surface p-4">
        <span className="mono mt-0.5 shrink-0 bg-accent px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-accent-ink">
          Catatan
        </span>
        <p className="text-[13px] leading-relaxed text-ink-2">
          Perubahan tersimpan di browser perangkat ini. Untuk membuatnya tampil di semua pengunjung,
          hubungkan database lebih dulu — sementara itu, pakai <strong className="text-ink">Ekspor</strong> untuk
          menyimpan katalog dan menyerahkannya ke pengembang.
        </p>
      </div>

      {/* Statistik + alat */}
      <div className="mt-6 grid grid-cols-1 gap-px border border-line bg-line sm:grid-cols-3">
        <Statistik label="Produk" nilai={hydrated ? String(items.length) : '—'} />
        <Statistik
          label="Total stok"
          nilai={hydrated ? String(items.reduce((n, p) => n + p.stok, 0)) : '—'}
        />
        <Statistik
          label="Nilai katalog"
          nilai={hydrated ? formatRupiah(nilaiKatalog) : '—'}
        />
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <AlatTombol ikon={<Download className="h-3.5 w-3.5" />} label="Ekspor JSON" onClick={ekspor} />
        <AlatTombol
          ikon={<Upload className="h-3.5 w-3.5" />}
          label="Impor JSON"
          onClick={() => setImporTerbuka(true)}
        />
        <AlatTombol
          ikon={<RotateCcw className="h-3.5 w-3.5" />}
          label="Kembalikan ke awal"
          onClick={() => {
            if (confirm('Kembalikan katalog ke isi awal? Perubahanmu akan hilang.')) {
              reset();
              beri('Katalog dikembalikan ke awal');
            }
          }}
        />
      </div>

      {/* Daftar produk */}
      <div className="mt-6 overflow-hidden border border-line">
        {/* Header tabel (desktop) */}
        <div className="mono hidden grid-cols-12 gap-4 border-b border-line bg-surface px-4 py-3 text-[10px] uppercase tracking-widest text-ink-3 md:grid">
          <span className="col-span-5">Produk</span>
          <span className="col-span-2">Kategori</span>
          <span className="col-span-2 text-right">Harga</span>
          <span className="col-span-1 text-right">Stok</span>
          <span className="col-span-2 text-right">Aksi</span>
        </div>

        {!hydrated ? (
          <div className="mono px-4 py-16 text-center text-[12px] uppercase tracking-widest text-ink-3">
            Memuat katalog…
          </div>
        ) : items.length === 0 ? (
          <div className="px-4 py-16 text-center">
            <p className="mono text-[12px] uppercase tracking-widest text-ink-3">Katalog kosong</p>
            <button
              onClick={() => setForm({ buka: true, produk: null })}
              className="mono mt-3 inline-flex items-center gap-2 border border-ink px-4 py-2.5 text-[11px] uppercase tracking-widest text-ink transition-colors hover:bg-ink hover:text-bg"
            >
              <Plus className="h-3.5 w-3.5" /> Tambah produk pertama
            </button>
          </div>
        ) : (
          <ul className="divide-y divide-line">
            <AnimatePresence initial={false}>
              {items.map((p) => (
                <motion.li
                  key={p.id}
                  layout
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.25 }}
                  className="grid grid-cols-1 items-center gap-3 px-4 py-3 md:grid-cols-12 md:gap-4"
                >
                  <div className="flex items-center gap-3 md:col-span-5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={p.gambar}
                      alt=""
                      className="h-14 w-12 shrink-0 border border-line object-cover"
                    />
                    <div className="min-w-0">
                      <span className="block truncate font-display text-[15px] font-bold uppercase tracking-tight text-ink">
                        {p.nama}
                      </span>
                      <span className="mono block text-[10px] uppercase tracking-wider text-ink-3">
                        {p.id} · {p.ukuran.length} ukuran
                      </span>
                    </div>
                  </div>

                  <span className="mono text-[11px] uppercase tracking-wider text-ink-2 md:col-span-2">
                    {p.kategori}
                  </span>

                  <span className="mono text-[13px] tabular-nums text-ink md:col-span-2 md:text-right">
                    {formatRupiah(p.harga)}
                  </span>

                  <span
                    className={`mono text-[13px] tabular-nums md:col-span-1 md:text-right ${
                      p.stok <= 12 ? 'text-danger' : 'text-ink-2'
                    }`}
                  >
                    {p.stok}
                  </span>

                  <div className="flex gap-1 md:col-span-2 md:justify-end">
                    <button
                      onClick={() => setForm({ buka: true, produk: p })}
                      className="border border-line p-2 text-ink-2 transition-colors hover:border-accent hover:text-ink"
                      aria-label={`Ubah ${p.nama}`}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => setKonfirmasiHapus(p.id)}
                      className="border border-line p-2 text-ink-2 transition-colors hover:border-danger hover:text-danger"
                      aria-label={`Hapus ${p.nama}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {/* Konfirmasi hapus inline */}
                  <AnimatePresence>
                    {konfirmasiHapus === p.id && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="col-span-full overflow-hidden"
                      >
                        <div className="mt-2 flex items-center justify-between gap-3 border border-danger/40 bg-danger/5 px-3 py-2.5">
                          <span className="text-[12px] text-ink-2">
                            Hapus <strong className="text-ink">{p.nama}</strong>?
                          </span>
                          <div className="flex gap-1.5">
                            <button
                              onClick={() => setKonfirmasiHapus(null)}
                              className="mono border border-line px-3 py-1.5 text-[10px] uppercase tracking-widest text-ink-2 hover:text-ink"
                            >
                              Batal
                            </button>
                            <button
                              onClick={() => {
                                hapus(p.id);
                                setKonfirmasiHapus(null);
                                beri(`Produk ${p.nama} dihapus`);
                              }}
                              className="mono bg-danger px-3 py-1.5 text-[10px] font-semibold uppercase tracking-widest text-white"
                            >
                              Hapus
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        )}
      </div>

      {/* Lihat toko */}
      <div className="mt-6 flex justify-center">
        <Link
          href="/#katalog"
          className="mono inline-flex items-center gap-2 border border-line px-4 py-2.5 text-[11px] uppercase tracking-widest text-ink-2 transition-colors hover:border-accent hover:text-ink"
        >
          <Eye className="h-3.5 w-3.5" /> Lihat hasilnya di toko
        </Link>
      </div>

      {/* Form tambah/ubah */}
      {form.buka && (
        <ProductForm
          produk={form.produk}
          items={items}
          onSimpan={simpan}
          onTutup={() => setForm({ buka: false, produk: null })}
        />
      )}

      {/* Impor */}
      <AnimatePresence>
        {imporTerbuka && (
          <ImporDialog
            onTutup={() => setImporTerbuka(false)}
            onImpor={(daftar) => {
              gantiSemua(daftar);
              setImporTerbuka(false);
              beri(`${daftar.length} produk diimpor`);
            }}
          />
        )}
      </AnimatePresence>

      {/* Notifikasi */}
      <AnimatePresence>
        {pesan && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-5 left-1/2 z-[90] flex -translate-x-1/2 items-center gap-2 border border-line bg-ink px-4 py-3 shadow-xl"
          >
            <Check className="h-4 w-4 text-accent" />
            <span className="mono text-[11px] uppercase tracking-widest text-bg">{pesan}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Statistik({ label, nilai }: { label: string; nilai: string }) {
  return (
    <div className="bg-bg px-4 py-4">
      <span className="mono block text-[10px] uppercase tracking-widest text-ink-3">{label}</span>
      <span className="mono mt-1 block text-xl font-semibold tabular-nums text-ink">{nilai}</span>
    </div>
  );
}

function AlatTombol({
  ikon,
  label,
  onClick,
}: {
  ikon: React.ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="mono flex items-center gap-2 border border-line px-3 py-2 text-[11px] uppercase tracking-widest text-ink-2 transition-colors hover:border-ink hover:text-ink"
    >
      {ikon}
      {label}
    </button>
  );
}

function ImporDialog({
  onTutup,
  onImpor,
}: {
  onTutup: () => void;
  onImpor: (daftar: Product[]) => void;
}) {
  const [teks, setTeks] = useState('');
  const [galat, setGalat] = useState('');

  function proses() {
    try {
      const data = JSON.parse(teks);
      if (!Array.isArray(data) || data.length === 0) {
        setGalat('JSON harus berupa daftar produk yang tidak kosong');
        return;
      }
      const valid = data.every(
        (p) => p && typeof p.id === 'string' && typeof p.nama === 'string' && typeof p.harga === 'number',
      );
      if (!valid) {
        setGalat('Format produk tidak sesuai (butuh id, nama, harga)');
        return;
      }
      onImpor(data as Product[]);
    } catch {
      setGalat('Teks bukan JSON yang valid');
    }
  }

  return (
    <div className="fixed inset-0 z-[85] flex items-center justify-center p-4">
      <motion.div
        className="fixed inset-0 bg-black/70 backdrop-blur-[3px]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onTutup}
      />
      <motion.div
        className="relative z-10 w-full max-w-lg border border-line bg-bg p-5"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 16 }}
      >
        <h3 className="font-display text-xl font-extrabold uppercase tracking-tight text-ink">
          Impor katalog
        </h3>
        <p className="mt-1.5 text-[13px] leading-relaxed text-ink-2">
          Tempel isi berkas JSON hasil ekspor. Ini akan mengganti seluruh katalog.
        </p>
        <textarea
          value={teks}
          onChange={(e) => {
            setTeks(e.target.value);
            setGalat('');
          }}
          rows={8}
          placeholder='[ { "id": "SND-01", "nama": "…", "harga": 239000, … } ]'
          className="mono mt-3 w-full resize-none border border-line bg-surface px-3 py-2 text-[12px] text-ink outline-none focus:border-accent"
        />
        {galat && (
          <span className="mono mt-1 block text-[10px] uppercase tracking-wider text-danger">{galat}</span>
        )}
        <div className="mt-4 flex gap-2">
          <button
            onClick={onTutup}
            className="mono flex-1 border border-line px-4 py-3 text-[11px] uppercase tracking-widest text-ink-2 transition-colors hover:border-ink hover:text-ink"
          >
            Batal
          </button>
          <button
            onClick={proses}
            className="mono flex-1 bg-ink px-4 py-3 text-[11px] font-semibold uppercase tracking-widest text-bg transition-colors hover:bg-accent hover:text-accent-ink"
          >
            Impor
          </button>
        </div>
      </motion.div>
    </div>
  );
}
