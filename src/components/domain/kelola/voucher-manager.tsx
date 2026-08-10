'use client';

import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus, Pencil, Trash2, RotateCcw, Check, X, Ticket } from 'lucide-react';
import { useVouchers, useVouchersHydrated } from '@/hooks/use-vouchers';
import { formatRupiah } from '@/lib/catalog';
import type { TipeVoucher, Voucher } from '@/lib/voucher';

const LABEL_TIPE: Record<TipeVoucher, string> = {
  persen: 'Diskon persen',
  nominal: 'Potong nominal',
  gratis_ongkir: 'Gratis ongkir',
};

export function VoucherManager() {
  const hydrated = useVouchersHydrated();
  const items = useVouchers((s) => s.items);
  const tambah = useVouchers((s) => s.tambah);
  const ubah = useVouchers((s) => s.ubah);
  const hapus = useVouchers((s) => s.hapus);
  const reset = useVouchers((s) => s.reset);

  const [form, setForm] = useState<{ buka: boolean; voucher: Voucher | null }>({
    buka: false,
    voucher: null,
  });
  const [pesan, setPesan] = useState<string | null>(null);

  function beri(t: string) {
    setPesan(t);
    window.setTimeout(() => setPesan(null), 2400);
  }

  function simpan(v: Voucher, mode: 'tambah' | 'ubah') {
    if (mode === 'tambah') {
      if (items.some((x) => x.kode.toUpperCase() === v.kode.toUpperCase())) {
        beri(`Kode ${v.kode} sudah ada`);
        return;
      }
      tambah(v);
      beri(`Voucher ${v.kode} dibuat`);
    } else {
      ubah(v.kode, v);
      beri(`Voucher ${v.kode} diperbarui`);
    }
    setForm({ buka: false, voucher: null });
  }

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-extrabold uppercase tracking-tight text-ink sm:text-4xl">
            Kelola voucher
          </h1>
          <p className="mt-2 max-w-lg text-[14px] leading-relaxed text-ink-2">
            Buat kode promo yang langsung bisa dipakai pembeli di halaman checkout.
          </p>
        </div>
        <button
          onClick={() => setForm({ buka: true, voucher: null })}
          className="mono group relative flex items-center justify-center gap-2 overflow-hidden bg-ink px-5 py-3.5 text-[11px] font-semibold uppercase tracking-widest text-bg"
        >
          <span className="absolute inset-0 origin-bottom scale-y-0 bg-accent transition-transform duration-300 ease-out group-hover:scale-y-100" />
          <span className="relative flex items-center gap-2 transition-colors group-hover:text-accent-ink">
            <Plus className="h-4 w-4" /> Buat voucher
          </span>
        </button>
      </div>

      <div className="mt-6 overflow-hidden border border-line">
        <div className="mono hidden grid-cols-12 gap-4 border-b border-line bg-surface px-4 py-3 text-[10px] uppercase tracking-widest text-ink-3 md:grid">
          <span className="col-span-3">Kode</span>
          <span className="col-span-4">Ketentuan</span>
          <span className="col-span-2 text-right">Min belanja</span>
          <span className="col-span-1 text-right">Pakai</span>
          <span className="col-span-2 text-right">Aksi</span>
        </div>

        {!hydrated ? (
          <div className="mono px-4 py-16 text-center text-[12px] uppercase tracking-widest text-ink-3">
            Memuat…
          </div>
        ) : items.length === 0 ? (
          <div className="px-4 py-16 text-center">
            <p className="mono text-[12px] uppercase tracking-widest text-ink-3">Belum ada voucher</p>
          </div>
        ) : (
          <ul className="divide-y divide-line">
            <AnimatePresence initial={false}>
              {items.map((v) => (
                <motion.li
                  key={v.kode}
                  layout
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="grid grid-cols-1 items-center gap-3 px-4 py-3 md:grid-cols-12 md:gap-4"
                >
                  <div className="flex items-center gap-2 md:col-span-3">
                    <Ticket className={`h-4 w-4 ${v.aktif ? 'text-accent' : 'text-ink-3'}`} />
                    <span>
                      <span className="mono block text-[14px] font-semibold uppercase tracking-wider text-ink">
                        {v.kode}
                      </span>
                      <span className="mono block text-[10px] uppercase tracking-wider text-ink-3">
                        {LABEL_TIPE[v.tipe]}
                        {!v.aktif && ' · nonaktif'}
                      </span>
                    </span>
                  </div>
                  <span className="text-[12px] text-ink-2 md:col-span-4">{v.deskripsi}</span>
                  <span className="mono text-[12px] tabular-nums text-ink-2 md:col-span-2 md:text-right">
                    {formatRupiah(v.minBelanja)}
                  </span>
                  <span className="mono text-[12px] tabular-nums text-ink-3 md:col-span-1 md:text-right">
                    {v.terpakai}
                    {v.kuota ? `/${v.kuota}` : ''}
                  </span>
                  <div className="flex gap-1 md:col-span-2 md:justify-end">
                    <button
                      onClick={() => setForm({ buka: true, voucher: v })}
                      className="border border-line p-2 text-ink-2 transition-colors hover:border-accent hover:text-ink"
                      aria-label={`Ubah ${v.kode}`}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => {
                        if (confirm(`Hapus voucher ${v.kode}?`)) {
                          hapus(v.kode);
                          beri(`Voucher ${v.kode} dihapus`);
                        }
                      }}
                      className="border border-line p-2 text-ink-2 transition-colors hover:border-danger hover:text-danger"
                      aria-label={`Hapus ${v.kode}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        )}
      </div>

      <div className="mt-4">
        <button
          onClick={() => {
            if (confirm('Kembalikan voucher ke daftar awal?')) {
              reset();
              beri('Voucher dikembalikan ke awal');
            }
          }}
          className="mono flex items-center gap-2 border border-line px-3 py-2 text-[11px] uppercase tracking-widest text-ink-2 transition-colors hover:border-ink hover:text-ink"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Kembalikan ke awal
        </button>
      </div>

      {form.buka && (
        <VoucherForm
          voucher={form.voucher}
          onSimpan={simpan}
          onTutup={() => setForm({ buka: false, voucher: null })}
        />
      )}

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

/* ---------- Form ---------- */

interface Draf {
  kode: string;
  deskripsi: string;
  tipe: TipeVoucher;
  nilai: string;
  maksPotongan: string;
  minBelanja: string;
  kuota: string;
  berakhir: string;
  aktif: boolean;
}

function keDraf(v: Voucher): Draf {
  return {
    kode: v.kode,
    deskripsi: v.deskripsi,
    tipe: v.tipe,
    nilai: String(v.nilai || ''),
    maksPotongan: v.maksPotongan ? String(v.maksPotongan) : '',
    minBelanja: String(v.minBelanja),
    kuota: v.kuota ? String(v.kuota) : '',
    berakhir: v.berakhir ?? '',
    aktif: v.aktif,
  };
}

const DRAF_KOSONG: Draf = {
  kode: '',
  deskripsi: '',
  tipe: 'persen',
  nilai: '',
  maksPotongan: '',
  minBelanja: '',
  kuota: '',
  berakhir: '',
  aktif: true,
};

function VoucherForm({
  voucher,
  onSimpan,
  onTutup,
}: {
  voucher: Voucher | null;
  onSimpan: (v: Voucher, mode: 'tambah' | 'ubah') => void;
  onTutup: () => void;
}) {
  const [d, setD] = useState<Draf>(voucher ? keDraf(voucher) : DRAF_KOSONG);
  const [galat, setGalat] = useState<Record<string, string>>({});

  function set<K extends keyof Draf>(k: K, v: Draf[K]) {
    setD((p) => ({ ...p, [k]: v }));
  }

  function simpan() {
    const g: Record<string, string> = {};
    if (!d.kode.trim()) g.kode = 'Kode wajib diisi';
    if (!d.deskripsi.trim()) g.deskripsi = 'Deskripsi wajib diisi';
    if (d.tipe !== 'gratis_ongkir' && (!d.nilai || Number(d.nilai) <= 0))
      g.nilai = 'Nilai harus lebih dari 0';
    if (d.tipe === 'persen' && Number(d.nilai) > 100) g.nilai = 'Persen maksimal 100';
    setGalat(g);
    if (Object.keys(g).length > 0) return;

    const v: Voucher = {
      kode: d.kode.trim().toUpperCase().replace(/\s+/g, ''),
      deskripsi: d.deskripsi.trim(),
      tipe: d.tipe,
      nilai: d.tipe === 'gratis_ongkir' ? 0 : Number(d.nilai),
      maksPotongan: d.tipe === 'persen' && d.maksPotongan ? Number(d.maksPotongan) : undefined,
      minBelanja: Number(d.minBelanja) || 0,
      kuota: d.kuota ? Number(d.kuota) : undefined,
      terpakai: voucher?.terpakai ?? 0,
      aktif: d.aktif,
      berakhir: d.berakhir || undefined,
    };
    onSimpan(v, voucher ? 'ubah' : 'tambah');
  }

  return (
    <div className="fixed inset-0 z-[85] flex items-start justify-center overflow-y-auto p-3 sm:p-6">
      <motion.div
        className="fixed inset-0 bg-black/70 backdrop-blur-[3px]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        onClick={onTutup}
      />
      <motion.div
        className="relative z-10 my-4 w-full max-w-lg border border-line bg-bg"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="font-display text-xl font-extrabold uppercase tracking-tight text-ink">
            {voucher ? `Ubah ${voucher.kode}` : 'Buat voucher'}
          </h2>
          <button onClick={onTutup} className="p-2 text-ink-3 hover:text-ink" aria-label="Tutup">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 p-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <B label="Kode voucher" galat={galat.kode}>
              <input
                value={d.kode}
                onChange={(e) => set('kode', e.target.value.toUpperCase().replace(/\s+/g, ''))}
                disabled={!!voucher}
                placeholder="KAVAE10"
                className="mono w-full border border-line bg-surface px-3 py-2 text-[13px] uppercase tracking-wider text-ink outline-none focus:border-accent disabled:opacity-60"
              />
            </B>
            <B label="Tipe">
              <select
                value={d.tipe}
                onChange={(e) => set('tipe', e.target.value as TipeVoucher)}
                className="w-full appearance-none border border-line bg-surface px-3 py-2 text-[13px] text-ink outline-none focus:border-accent"
              >
                <option value="persen">Diskon persen (%)</option>
                <option value="nominal">Potong nominal (Rp)</option>
                <option value="gratis_ongkir">Gratis ongkir</option>
              </select>
            </B>
          </div>

          <B label="Deskripsi" galat={galat.deskripsi}>
            <input
              value={d.deskripsi}
              onChange={(e) => set('deskripsi', e.target.value)}
              placeholder="Diskon 10% maksimal Rp 30.000"
              className="w-full border border-line bg-surface px-3 py-2 text-[13px] text-ink outline-none focus:border-accent"
            />
          </B>

          {d.tipe !== 'gratis_ongkir' && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <B label={d.tipe === 'persen' ? 'Persen (%)' : 'Nominal (Rp)'} galat={galat.nilai}>
                <Num value={d.nilai} onChange={(v) => set('nilai', v)} />
              </B>
              {d.tipe === 'persen' && (
                <B label="Maks potongan (Rp)">
                  <Num value={d.maksPotongan} onChange={(v) => set('maksPotongan', v)} placeholder="opsional" />
                </B>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <B label="Min belanja (Rp)">
              <Num value={d.minBelanja} onChange={(v) => set('minBelanja', v)} />
            </B>
            <B label="Kuota">
              <Num value={d.kuota} onChange={(v) => set('kuota', v)} placeholder="∞" />
            </B>
            <B label="Berakhir">
              <input
                type="date"
                value={d.berakhir}
                onChange={(e) => set('berakhir', e.target.value)}
                className="mono w-full border border-line bg-surface px-3 py-2 text-[13px] text-ink outline-none focus:border-accent"
              />
            </B>
          </div>

          <label className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => set('aktif', !d.aktif)}
              className={`relative h-5 w-9 border transition-colors ${d.aktif ? 'border-accent bg-accent' : 'border-line bg-surface'}`}
              aria-pressed={d.aktif}
            >
              <span
                className={`absolute top-0.5 h-3.5 w-3.5 bg-bg transition-all ${d.aktif ? 'left-4' : 'left-0.5'}`}
              />
            </button>
            <span className="mono text-[11px] uppercase tracking-widest text-ink-2">
              {d.aktif ? 'Aktif' : 'Nonaktif'}
            </span>
          </label>
        </div>

        <div className="flex gap-2 border-t border-line px-5 py-4">
          <button
            onClick={onTutup}
            className="mono flex-1 border border-line px-4 py-3 text-[11px] uppercase tracking-widest text-ink-2 transition-colors hover:border-ink hover:text-ink"
          >
            Batal
          </button>
          <button
            onClick={simpan}
            className="mono flex-1 bg-ink px-4 py-3 text-[11px] font-semibold uppercase tracking-widest text-bg transition-colors hover:bg-accent hover:text-accent-ink"
          >
            {voucher ? 'Simpan' : 'Buat voucher'}
          </button>
        </div>
      </motion.div>
    </div>
  );
}

function B({ label, galat, children }: { label: string; galat?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mono mb-1.5 block text-[10px] uppercase tracking-widest text-ink-3">{label}</span>
      {children}
      {galat && <span className="mono mt-1 block text-[10px] uppercase tracking-wider text-danger">{galat}</span>}
    </label>
  );
}

function Num({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <input
      type="text"
      inputMode="numeric"
      value={value}
      onChange={(e) => onChange(e.target.value.replace(/[^\d]/g, ''))}
      placeholder={placeholder}
      className="mono w-full border border-line bg-surface px-3 py-2 text-[13px] tabular-nums text-ink outline-none focus:border-accent"
    />
  );
}
