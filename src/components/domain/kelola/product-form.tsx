'use client';

import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Upload, Loader2, Image as ImageIcon } from 'lucide-react';
import {
  KATEGORI_PILIHAN,
  SEMUA_UKURAN,
  formatRupiah,
  type CategorySlug,
  type Product,
} from '@/lib/catalog';
import { buatIdProduk } from '@/hooks/use-products';

interface Draf {
  nama: string;
  kategoriSlug: CategorySlug;
  kategori: string;
  harga: string;
  hargaCoret: string;
  gambar: string;
  ukuran: number[];
  bahan: string;
  konstruksi: string;
  beratGram: string;
  bengkel: string;
  stok: string;
  terjual: string;
  rating: string;
  jumlahUlasan: string;
  ringkasan: string;
}

const DRAF_KOSONG: Draf = {
  nama: '',
  kategoriSlug: 'sendal',
  kategori: 'Sendal kulit',
  harga: '',
  hargaCoret: '',
  gambar: '',
  ukuran: [40, 41, 42, 43],
  bahan: '',
  konstruksi: '',
  beratGram: '450',
  bengkel: 'Bengkel Kavae · Sukaregang',
  stok: '20',
  terjual: '0',
  rating: '5',
  jumlahUlasan: '0',
  ringkasan: '',
};

function keDraf(p: Product): Draf {
  return {
    nama: p.nama,
    kategoriSlug: p.kategoriSlug,
    kategori: p.kategori,
    harga: String(p.harga),
    hargaCoret: p.hargaCoret ? String(p.hargaCoret) : '',
    gambar: p.gambar,
    ukuran: [...p.ukuran],
    bahan: p.bahan,
    konstruksi: p.konstruksi,
    beratGram: String(p.beratGram),
    bengkel: p.bengkel,
    stok: String(p.stok),
    terjual: String(p.terjual),
    rating: String(p.rating),
    jumlahUlasan: String(p.jumlahUlasan),
    ringkasan: p.ringkasan,
  };
}

/** Perkecil gambar ke maksimal 1000px lalu jadikan data URL agar muat di localStorage. */
function bacaGambar(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca berkas'));
    reader.onload = () => {
      const img = new window.Image();
      img.onerror = () => reject(new Error('Berkas bukan gambar yang valid'));
      img.onload = () => {
        const maks = 1000;
        const skala = Math.min(1, maks / Math.max(img.width, img.height));
        const w = Math.round(img.width * skala);
        const h = Math.round(img.height * skala);
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('Canvas tidak didukung'));
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export function ProductForm({
  produk,
  items,
  onSimpan,
  onTutup,
}: {
  produk: Product | null;
  items: Product[];
  onSimpan: (p: Product, mode: 'tambah' | 'ubah') => void;
  onTutup: () => void;
}) {
  const [draf, setDraf] = useState<Draf>(produk ? keDraf(produk) : DRAF_KOSONG);
  const [galat, setGalat] = useState<Record<string, string>>({});
  const [memuatGambar, setMemuatGambar] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onTutup();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onTutup]);

  function set<K extends keyof Draf>(kunci: K, nilai: Draf[K]) {
    setDraf((d) => ({ ...d, [kunci]: nilai }));
  }

  function toggleUkuran(u: number) {
    setDraf((d) => ({
      ...d,
      ukuran: d.ukuran.includes(u)
        ? d.ukuran.filter((x) => x !== u)
        : [...d.ukuran, u].sort((a, b) => a - b),
    }));
  }

  async function pilihGambar(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setMemuatGambar(true);
    try {
      const dataUrl = await bacaGambar(file);
      set('gambar', dataUrl);
      setGalat((g) => ({ ...g, gambar: '' }));
    } catch (err) {
      setGalat((g) => ({ ...g, gambar: err instanceof Error ? err.message : 'Gagal memuat' }));
    } finally {
      setMemuatGambar(false);
    }
  }

  function validasi(): boolean {
    const g: Record<string, string> = {};
    if (!draf.nama.trim()) g.nama = 'Nama produk wajib diisi';
    if (!draf.harga || Number(draf.harga) <= 0) g.harga = 'Harga harus lebih dari 0';
    if (draf.hargaCoret && Number(draf.hargaCoret) <= Number(draf.harga))
      g.hargaCoret = 'Harga coret harus lebih tinggi dari harga jual';
    if (!draf.gambar.trim()) g.gambar = 'Tambahkan foto atau tautan gambar';
    if (draf.ukuran.length === 0) g.ukuran = 'Pilih minimal satu ukuran';
    if (!draf.ringkasan.trim()) g.ringkasan = 'Tulis ringkasan singkat';
    setGalat(g);
    return Object.keys(g).length === 0;
  }

  function simpan() {
    if (!validasi()) return;
    const rating = Math.min(5, Math.max(1, Number(draf.rating) || 5));
    const produkBaru: Product = {
      id: produk ? produk.id : buatIdProduk(draf.kategoriSlug, items),
      nama: draf.nama.trim(),
      kategori: draf.kategori.trim() || labelKategori(draf.kategoriSlug),
      kategoriSlug: draf.kategoriSlug,
      harga: Number(draf.harga),
      hargaCoret: draf.hargaCoret ? Number(draf.hargaCoret) : undefined,
      gambar: draf.gambar.trim(),
      ukuran: draf.ukuran,
      bahan: draf.bahan.trim() || 'Kulit sapi asli Garut',
      konstruksi: draf.konstruksi.trim() || 'Jahit tangan',
      beratGram: Number(draf.beratGram) || 450,
      bengkel: draf.bengkel.trim() || 'Bengkel Kavae · Sukaregang',
      stok: Number(draf.stok) || 0,
      terjual: Number(draf.terjual) || 0,
      rating,
      jumlahUlasan: Number(draf.jumlahUlasan) || 0,
      ringkasan: draf.ringkasan.trim(),
    };
    onSimpan(produkBaru, produk ? 'ubah' : 'tambah');
  }

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[80] flex items-start justify-center overflow-y-auto p-3 sm:p-6">
        <motion.div
          className="fixed inset-0 bg-black/70 backdrop-blur-[3px]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onTutup}
        />

        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={produk ? 'Ubah produk' : 'Tambah produk'}
          className="relative z-10 my-4 w-full max-w-2xl border border-line bg-bg"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-bg px-5 py-4">
            <div>
              <span className="mono block text-[10px] uppercase tracking-widest text-ink-3">
                {produk ? `Ubah · ${produk.id}` : 'Produk baru'}
              </span>
              <h2 className="font-display text-xl font-extrabold uppercase tracking-tight text-ink">
                {produk ? draf.nama || 'Tanpa nama' : 'Tambah produk'}
              </h2>
            </div>
            <button
              onClick={onTutup}
              className="p-2 text-ink-3 transition-colors hover:text-ink"
              aria-label="Tutup"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="space-y-5 p-5">
            {/* Foto */}
            {/* Berisi tombol unggah + dua input, jadi grup — bukan satu kontrol. */}
            <Bidang label="Foto produk" galat={galat.gambar} grup>
              <div className="flex gap-4">
                <div className="relative h-28 w-24 shrink-0 overflow-hidden border border-line bg-surface">
                  {draf.gambar ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={draf.gambar} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <span className="flex h-full items-center justify-center text-ink-3">
                      <ImageIcon className="h-6 w-6" />
                    </span>
                  )}
                </div>
                <div className="flex-1 space-y-2">
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    disabled={memuatGambar}
                    className="mono flex w-full items-center justify-center gap-2 border border-ink px-3 py-2.5 text-[11px] uppercase tracking-widest text-ink transition-colors hover:bg-ink hover:text-bg disabled:opacity-60"
                  >
                    {memuatGambar ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Upload className="h-3.5 w-3.5" />
                    )}
                    Unggah dari perangkat
                  </button>
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    onChange={pilihGambar}
                    className="hidden"
                  />
                  <input
                    type="url"
                    value={draf.gambar.startsWith('data:') ? '' : draf.gambar}
                    onChange={(e) => set('gambar', e.target.value)}
                    aria-label="Tautan gambar produk"
                    placeholder="atau tempel tautan gambar…"
                    className="mono w-full border border-line bg-surface px-3 py-2 text-[12px] text-ink outline-none focus:border-accent"
                  />
                  {draf.gambar.startsWith('data:') && (
                    <span className="mono block text-[10px] uppercase tracking-wider text-ok">
                      Foto tersimpan di perangkat
                    </span>
                  )}
                </div>
              </div>
            </Bidang>

            {/* Nama + kategori */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Bidang label="Nama produk" galat={galat.nama}>
                <Input
                  value={draf.nama}
                  onChange={(v) => set('nama', v)}
                  placeholder="Sandal Slop Cognac"
                />
              </Bidang>
              <Bidang label="Kategori" grup>
                <div className="relative flex flex-wrap gap-1">
                  {KATEGORI_PILIHAN.map((k) => {
                    const dipilih = draf.kategoriSlug === k.slug;
                    return (
                      <button
                        key={k.slug}
                        type="button"
                        aria-pressed={dipilih}
                        onClick={() => {
                          set('kategoriSlug', k.slug);
                          set('kategori', k.label);
                        }}
                        className={`mono border px-2.5 py-1.5 text-[11px] uppercase tracking-wider transition-colors ${
                          dipilih
                            ? 'border-ink bg-ink text-bg'
                            : 'border-line text-ink-3 hover:border-ink hover:text-ink'
                        }`}
                      >
                        {k.label}
                      </button>
                    );
                  })}
                </div>
              </Bidang>
            </div>

            {/* Harga */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Bidang label="Harga jual (Rp)" galat={galat.harga} bantuan={hint(draf.harga)}>
                <Input value={draf.harga} onChange={(v) => set('harga', angka(v))} placeholder="239000" mono />
              </Bidang>
              <Bidang label="Harga coret (opsional)" galat={galat.hargaCoret} bantuan={hint(draf.hargaCoret)}>
                <Input
                  value={draf.hargaCoret}
                  onChange={(v) => set('hargaCoret', angka(v))}
                  placeholder="315000"
                  mono
                />
              </Bidang>
            </div>

            {/* Ukuran */}
            <Bidang label="Ukuran tersedia (EUR)" galat={galat.ukuran} grup>
              <div className="flex flex-wrap gap-1">
                {SEMUA_UKURAN.map((u) => {
                  const dipilih = draf.ukuran.includes(u);
                  return (
                    <button
                      key={u}
                      type="button"
                      aria-pressed={dipilih}
                      aria-label={`Ukuran ${u}`}
                      onClick={() => toggleUkuran(u)}
                      className={`mono h-9 w-9 border text-[12px] tabular-nums transition-colors ${
                        dipilih
                          ? 'border-accent bg-accent text-accent-ink'
                          : 'border-line text-ink-3 hover:border-ink hover:text-ink'
                      }`}
                    >
                      {u}
                    </button>
                  );
                })}
              </div>
            </Bidang>

            {/* Rincian bengkel */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Bidang label="Bahan">
                <Input value={draf.bahan} onChange={(v) => set('bahan', v)} placeholder="Kulit sapi pull-up Sukaregang" />
              </Bidang>
              <Bidang label="Konstruksi">
                <Input value={draf.konstruksi} onChange={(v) => set('konstruksi', v)} placeholder="Jahit tangan, sol karet" />
              </Bidang>
              <Bidang label="Bengkel">
                <Input value={draf.bengkel} onChange={(v) => set('bengkel', v)} placeholder="Bengkel Pak Tarya · Sukaregang" />
              </Bidang>
              <Bidang label="Berat (gram)">
                <Input value={draf.beratGram} onChange={(v) => set('beratGram', angka(v))} placeholder="420" mono />
              </Bidang>
            </div>

            {/* Angka toko */}
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <Bidang label="Stok">
                <Input value={draf.stok} onChange={(v) => set('stok', angka(v))} mono />
              </Bidang>
              <Bidang label="Terjual">
                <Input value={draf.terjual} onChange={(v) => set('terjual', angka(v))} mono />
              </Bidang>
              <Bidang label="Rating (1–5)">
                <Input value={draf.rating} onChange={(v) => set('rating', v)} mono />
              </Bidang>
              <Bidang label="Jml ulasan">
                <Input value={draf.jumlahUlasan} onChange={(v) => set('jumlahUlasan', angka(v))} mono />
              </Bidang>
            </div>

            {/* Ringkasan */}
            <Bidang label="Ringkasan" galat={galat.ringkasan}>
              <textarea
                value={draf.ringkasan}
                onChange={(e) => set('ringkasan', e.target.value)}
                rows={3}
                placeholder="Satu-dua kalimat kenapa produk ini bagus…"
                className="w-full resize-none border border-line bg-surface px-3 py-2 text-[13px] leading-relaxed text-ink outline-none focus:border-accent"
              />
            </Bidang>
          </div>

          {/* Aksi */}
          <div className="sticky bottom-0 flex gap-2 border-t border-line bg-bg px-5 py-4">
            <button
              onClick={onTutup}
              className="mono flex-1 border border-line px-4 py-3 text-[11px] uppercase tracking-widest text-ink-2 transition-colors hover:border-ink hover:text-ink sm:flex-none sm:px-6"
            >
              Batal
            </button>
            <button
              onClick={simpan}
              className="mono group relative flex flex-1 items-center justify-center overflow-hidden bg-ink px-6 py-3 text-[11px] font-semibold uppercase tracking-widest text-bg"
            >
              <span className="absolute inset-0 origin-bottom scale-y-0 bg-accent transition-transform duration-300 ease-out group-hover:scale-y-100" />
              <span className="relative transition-colors group-hover:text-accent-ink">
                {produk ? 'Simpan perubahan' : 'Tambah ke katalog'}
              </span>
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

function labelKategori(slug: CategorySlug): string {
  return KATEGORI_PILIHAN.find((k) => k.slug === slug)?.label ?? 'Sepatu';
}

function angka(v: string): string {
  return v.replace(/[^\d]/g, '');
}

function hint(v: string): string | undefined {
  const n = Number(v);
  return n > 0 ? formatRupiah(n) : undefined;
}

function Bidang({
  label,
  galat,
  bantuan,
  grup,
  children,
}: {
  label: string;
  galat?: string;
  bantuan?: string;
  /**
   * True bila isinya sekumpulan tombol (kategori, ukuran), bukan satu input.
   * <label> hanya boleh menerangkan satu kontrol; membungkus banyak tombol
   * membuat pembaca layar tidak bisa memasangkan nama ke kontrol mana pun.
   * Untuk kasus itu dipakai <fieldset> + <legend>.
   */
  grup?: boolean;
  children: React.ReactNode;
}) {
  const isi = (
    <>
      {children}
      {galat && (
        <span className="mono mt-1 block text-[10px] uppercase tracking-wider text-danger">
          {galat}
        </span>
      )}
    </>
  );

  const judul = (
    <>
      {label}
      {bantuan && <span className="text-accent-text">{bantuan}</span>}
    </>
  );

  if (grup) {
    return (
      <fieldset className="block min-w-0 border-0 p-0">
        <legend className="mono mb-1.5 flex w-full items-center justify-between text-[10px] uppercase tracking-widest text-ink-3">
          {judul}
        </legend>
        {isi}
      </fieldset>
    );
  }

  return (
    <label className="block">
      <span className="mono mb-1.5 flex items-center justify-between text-[10px] uppercase tracking-widest text-ink-3">
        {judul}
      </span>
      {isi}
    </label>
  );
}

function Input({
  value,
  onChange,
  placeholder,
  mono,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  mono?: boolean;
}) {
  return (
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={`w-full border border-line bg-surface px-3 py-2 text-[13px] text-ink outline-none focus:border-accent ${
        mono ? 'mono tabular-nums' : ''
      }`}
    />
  );
}
