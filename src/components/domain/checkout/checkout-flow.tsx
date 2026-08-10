'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Loader2,
  MapPin,
  Truck,
  Ticket,
  MessageCircle,
  ShoppingBag,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useCart, AMBANG_GRATIS_ONGKIR } from '@/hooks/use-cart';
import { useProducts, useProductsHydrated } from '@/hooks/use-products';
import { useVouchers, useVouchersHydrated } from '@/hooks/use-vouchers';
import { useCheckout, useCheckoutHydrated, type FormAlamat } from '@/hooks/use-checkout';
import { useOrders } from '@/hooks/use-orders';
import { formatRupiah } from '@/lib/catalog';
import { WILAYAH, cariKota } from '@/lib/wilayah';
import { labelEta, type OpsiKurir } from '@/lib/ongkir';
import { LABEL_BAYAR, type MetodeBayar, type Order } from '@/lib/order';

const LANGKAH = [
  { n: 1, label: 'Alamat', ikon: MapPin },
  { n: 2, label: 'Pengiriman', ikon: Truck },
  { n: 3, label: 'Bayar', ikon: Ticket },
] as const;

const BERAT_DEFAULT = 800;

export function CheckoutFlow() {
  useProductsHydrated();
  useVouchersHydrated();
  const alamatSiap = useCheckoutHydrated();

  const items = useCart((s) => s.items);
  const clearCart = useCart((s) => s.clearCart);
  const produk = useProducts((s) => s.items);
  const catatPenjualan = useProducts((s) => s.catatPenjualan);
  const katalogVoucher = useVouchers((s) => s.items);
  const catatPemakaianVoucher = useVouchers((s) => s.catatPemakaian);
  const { alamat, setAlamat } = useCheckout();
  const simpanOrder = useOrders((s) => s.simpan);

  const [langkah, setLangkah] = useState(1);
  const [galat, setGalat] = useState<Record<string, string>>({});

  const [opsiKurir, setOpsiKurir] = useState<OpsiKurir[]>([]);
  const [kurir, setKurir] = useState<OpsiKurir | null>(null);
  const [memuatOngkir, setMemuatOngkir] = useState(false);
  const [galatOngkir, setGalatOngkir] = useState('');

  const [kodeVoucher, setKodeVoucher] = useState('');
  const [voucherDipakai, setVoucherDipakai] = useState<{
    kode: string;
    sasaran: 'produk' | 'ongkir';
    potongan: number;
    pesan: string;
  } | null>(null);
  const [memuatVoucher, setMemuatVoucher] = useState(false);
  const [galatVoucher, setGalatVoucher] = useState('');

  const [metodeBayar, setMetodeBayar] = useState<MetodeBayar>('qris');
  const [mengirim, setMengirim] = useState(false);
  const [orderJadi, setOrderJadi] = useState<{ order: Order; waLink: string } | null>(null);

  const subtotal = items.reduce((n, i) => n + i.harga * i.jumlah, 0);

  const gramTotal = useMemo(() => {
    return items.reduce((n, i) => {
      const p = produk.find((x) => x.id === i.id);
      return n + (p?.beratGram ?? BERAT_DEFAULT) * i.jumlah;
    }, 0);
  }, [items, produk]);

  const gratisOtomatis = subtotal >= AMBANG_GRATIS_ONGKIR;
  const ongkirTampil = gratisOtomatis ? 0 : (kurir?.biaya ?? 0);
  const diskonProduk = voucherDipakai?.sasaran === 'produk' ? voucherDipakai.potongan : 0;
  const diskonOngkir =
    voucherDipakai?.sasaran === 'ongkir' ? Math.min(voucherDipakai.potongan, ongkirTampil) : 0;
  const diskonTotal = diskonProduk + diskonOngkir;
  const total = Math.max(0, subtotal + ongkirTampil - diskonTotal);

  // Ambil ongkir dari endpoint saat masuk langkah 2.
  useEffect(() => {
    if (langkah !== 2 || !alamat.kotaId || gramTotal <= 0) return;
    let batal = false;
    setMemuatOngkir(true);
    setGalatOngkir('');
    fetch('/api/ongkir', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ kotaId: alamat.kotaId, gram: gramTotal }),
    })
      .then((r) => r.json())
      .then((data) => {
        if (batal) return;
        if (data.opsi) {
          setOpsiKurir(data.opsi);
          setKurir((k) => k ?? data.opsi[0] ?? null);
        } else {
          setGalatOngkir(data.error ?? 'Gagal menghitung ongkir');
        }
      })
      .catch(() => !batal && setGalatOngkir('Gagal menghubungi layanan ongkir'))
      .finally(() => !batal && setMemuatOngkir(false));
    return () => {
      batal = true;
    };
  }, [langkah, alamat.kotaId, gramTotal]);

  function validasiAlamat(): boolean {
    const g: Record<string, string> = {};
    if (!alamat.nama.trim()) g.nama = 'Nama penerima wajib diisi';
    if (alamat.telepon.replace(/\D/g, '').length < 9) g.telepon = 'Nomor HP tidak valid';
    if (!alamat.provinsi) g.provinsi = 'Pilih provinsi';
    if (!alamat.kotaId) g.kotaId = 'Pilih kota/kabupaten';
    if (!alamat.kecamatan.trim()) g.kecamatan = 'Kecamatan wajib diisi';
    if (!alamat.kelurahan.trim()) g.kelurahan = 'Kelurahan/desa wajib diisi';
    if (!alamat.alamatLengkap.trim()) g.alamatLengkap = 'Alamat lengkap wajib diisi';
    if (alamat.kodePos.replace(/\D/g, '').length !== 5) g.kodePos = 'Kode pos 5 digit';
    setGalat(g);
    return Object.keys(g).length === 0;
  }

  async function terapkanVoucher() {
    if (!kodeVoucher.trim()) return;
    setMemuatVoucher(true);
    setGalatVoucher('');
    try {
      const r = await fetch('/api/voucher/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kode: kodeVoucher,
          subtotal,
          ongkir: ongkirTampil,
          katalog: katalogVoucher,
        }),
      });
      const hasil = await r.json();
      if (hasil.valid) {
        setVoucherDipakai({
          kode: hasil.kode,
          sasaran: hasil.sasaran,
          potongan: hasil.potongan,
          pesan: hasil.pesan,
        });
        setGalatVoucher('');
      } else {
        setVoucherDipakai(null);
        setGalatVoucher(hasil.pesan ?? 'Voucher tidak valid');
      }
    } catch {
      setGalatVoucher('Gagal memeriksa voucher');
    } finally {
      setMemuatVoucher(false);
    }
  }

  async function buatPesanan() {
    if (!kurir) return;
    setMengirim(true);
    const tujuan = cariKota(alamat.kotaId);
    try {
      const r = await fetch('/api/order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          alamat: {
            nama: alamat.nama,
            telepon: alamat.telepon,
            provinsi: alamat.provinsi,
            kotaId: alamat.kotaId,
            kota: tujuan?.kota.nama ?? '',
            kecamatan: alamat.kecamatan,
            kelurahan: alamat.kelurahan,
            alamatLengkap: alamat.alamatLengkap,
            kodePos: alamat.kodePos,
            catatan: alamat.catatan,
          },
          items: items.map((i) => ({
            id: i.id,
            nama: i.nama,
            ukuran: i.ukuran,
            jumlah: i.jumlah,
            harga: i.harga,
          })),
          kurir: {
            kurir: kurir.kurir,
            layanan: kurir.layanan,
            biaya: kurir.biaya,
            eta: labelEta(kurir),
          },
          kodeVoucher: voucherDipakai?.kode,
          metodeBayar,
          ongkir: ongkirTampil,
          diskon: diskonTotal,
        }),
      });
      const data = await r.json();
      if (!r.ok || !data.order) {
        setGalatVoucher(data.error ?? 'Gagal membuat pesanan');
        setMengirim(false);
        return;
      }
      simpanOrder(data.order);
      // Stok berkurang & kuota voucher terpakai mengikuti pesanan yang jadi.
      catatPenjualan(items.map((i) => ({ id: i.id, jumlah: i.jumlah })));
      if (voucherDipakai?.kode) catatPemakaianVoucher(voucherDipakai.kode);
      setOrderJadi(data);
      clearCart();
      setLangkah(4);
      try {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#E9A83A', '#C4794A', '#EDF1F2'],
          disableForReducedMotion: true,
        });
      } catch {
        /* konfeti gagal, pesanan tetap dibuat */
      }
    } catch {
      setGalatVoucher('Gagal menghubungi server pesanan');
    } finally {
      setMengirim(false);
    }
  }

  // Keranjang kosong dan belum ada order jadi.
  if (items.length === 0 && langkah !== 4) {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <ShoppingBag className="mx-auto h-10 w-10 text-ink-3" />
        <h1 className="mt-4 font-display text-2xl font-extrabold uppercase tracking-tight text-ink">
          Keranjang kosong
        </h1>
        <p className="mt-2 text-[14px] text-ink-2">Pilih produk dulu sebelum checkout.</p>
        <Link
          href="/#katalog"
          className="mono mt-5 inline-flex items-center gap-2 bg-ink px-5 py-3 text-[11px] uppercase tracking-widest text-bg transition-colors hover:bg-accent hover:text-accent-ink"
        >
          Lihat katalog
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1000px] px-4 py-8 sm:px-6 lg:px-8">
      {/* Kepala + progres */}
      <div className="flex flex-col gap-4 border-b border-line pb-5 sm:flex-row sm:items-center sm:justify-between">
        <Link
          href="/"
          className="mono inline-flex items-center gap-1.5 text-[11px] uppercase tracking-widest text-ink-3 transition-colors hover:text-ink"
        >
          <ArrowLeft className="h-3 w-3" /> Toko
        </Link>
        {langkah < 4 && (
          <div className="flex items-center gap-1.5">
            {LANGKAH.map((l, i) => {
              const aktif = langkah === l.n;
              const selesai = langkah > l.n;
              return (
                <React.Fragment key={l.n}>
                  <div className="flex items-center gap-2">
                    <span
                      className={`mono flex h-7 w-7 items-center justify-center border text-[11px] ${
                        aktif
                          ? 'border-accent bg-accent text-accent-ink'
                          : selesai
                            ? 'border-ink bg-ink text-bg'
                            : 'border-line text-ink-3'
                      }`}
                    >
                      {selesai ? <Check className="h-3.5 w-3.5" /> : l.n}
                    </span>
                    <span
                      className={`mono hidden text-[10px] uppercase tracking-widest sm:block ${
                        aktif ? 'text-ink' : 'text-ink-3'
                      }`}
                    >
                      {l.label}
                    </span>
                  </div>
                  {i < LANGKAH.length - 1 && <span className="h-px w-5 bg-line" />}
                </React.Fragment>
              );
            })}
          </div>
        )}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Kolom utama */}
        <div className={langkah === 4 ? 'lg:col-span-8 lg:col-start-3' : 'lg:col-span-7'}>
          {/*
            Tanpa AnimatePresence: langkah lama langsung dilepas dan yang baru
            dipasang. Dengan mode="wait", klik cepat antar-langkah bisa membuat
            animasi keluar tak pernah selesai sehingga isi langkah tertahan.
            Ganti key memicu ulang animasi masuk, jadi transisinya tetap halus.
          */}
          <div>
            <motion.div
              key={langkah}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            >
              {langkah === 1 && (
                <StepAlamat
                  alamat={alamat}
                  setAlamat={setAlamat}
                  galat={galat}
                  siap={alamatSiap}
                />
              )}
              {langkah === 2 && (
                <StepPengiriman
                  memuat={memuatOngkir}
                  galat={galatOngkir}
                  opsi={opsiKurir}
                  dipilih={kurir}
                  onPilih={setKurir}
                  gratisOtomatis={gratisOtomatis}
                  gramTotal={gramTotal}
                />
              )}
              {langkah === 3 && (
                <StepBayar
                  kodeVoucher={kodeVoucher}
                  setKodeVoucher={setKodeVoucher}
                  terapkan={terapkanVoucher}
                  memuatVoucher={memuatVoucher}
                  galatVoucher={galatVoucher}
                  voucherDipakai={voucherDipakai}
                  hapusVoucher={() => {
                    setVoucherDipakai(null);
                    setKodeVoucher('');
                    setGalatVoucher('');
                  }}
                  metodeBayar={metodeBayar}
                  setMetodeBayar={setMetodeBayar}
                />
              )}
              {langkah === 4 && orderJadi && <StepSelesai data={orderJadi} />}
            </motion.div>
          </div>

          {/* Navigasi langkah */}
          {langkah < 4 && (
            <div className="mt-6 flex gap-2">
              {langkah > 1 && (
                <button
                  onClick={() => setLangkah((l) => l - 1)}
                  className="mono flex items-center gap-2 border border-line px-4 py-3 text-[11px] uppercase tracking-widest text-ink-2 transition-colors hover:border-ink hover:text-ink"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Kembali
                </button>
              )}
              {langkah === 1 && (
                <TombolLanjut
                  label="Lanjut ke pengiriman"
                  onClick={() => validasiAlamat() && setLangkah(2)}
                />
              )}
              {langkah === 2 && (
                <TombolLanjut
                  label="Lanjut ke pembayaran"
                  disabled={!kurir || memuatOngkir}
                  onClick={() => kurir && setLangkah(3)}
                />
              )}
              {langkah === 3 && (
                <TombolLanjut
                  label={mengirim ? 'Memproses…' : 'Buat pesanan'}
                  disabled={mengirim}
                  loading={mengirim}
                  onClick={buatPesanan}
                />
              )}
            </div>
          )}
        </div>

        {/* Ringkasan pesanan — disembunyikan di langkah selesai */}
        {langkah < 4 && (
          <div className="lg:col-span-5">
            <RingkasanPesanan
              items={items}
              subtotal={subtotal}
              ongkir={ongkirTampil}
              diskon={diskonTotal}
              total={total}
              kurir={kurir}
              gratisOtomatis={gratisOtomatis}
              voucherDipakai={voucherDipakai}
              langkah={langkah}
            />
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------- Langkah 1: Alamat ---------- */

function StepAlamat({
  alamat,
  setAlamat,
  galat,
  siap,
}: {
  alamat: FormAlamat;
  setAlamat: (a: Partial<FormAlamat>) => void;
  galat: Record<string, string>;
  siap: boolean;
}) {
  const provinsiTerpilih = WILAYAH.find((p) => p.nama === alamat.provinsi);

  return (
    <div>
      <h2 className="font-display text-xl font-extrabold uppercase tracking-tight text-ink">
        Alamat pengiriman
      </h2>
      {!siap ? (
        <p className="mono mt-4 text-[12px] uppercase tracking-widest text-ink-3">Memuat…</p>
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Nama penerima" galat={galat.nama} full>
            <In value={alamat.nama} onChange={(v) => setAlamat({ nama: v })} placeholder="Nama lengkap" />
          </Field>
          <Field label="Nomor HP / WhatsApp" galat={galat.telepon} full>
            <In
              value={alamat.telepon}
              onChange={(v) => setAlamat({ telepon: v.replace(/[^\d+]/g, '') })}
              placeholder="0812…"
              mono
            />
          </Field>
          <Field label="Provinsi" galat={galat.provinsi}>
            <Sel
              value={alamat.provinsi}
              onChange={(v) => setAlamat({ provinsi: v, kotaId: '' })}
              opsi={[{ v: '', t: 'Pilih provinsi' }, ...WILAYAH.map((p) => ({ v: p.nama, t: p.nama }))]}
            />
          </Field>
          <Field label="Kota / Kabupaten" galat={galat.kotaId}>
            <Sel
              value={alamat.kotaId}
              onChange={(v) => setAlamat({ kotaId: v })}
              disabled={!provinsiTerpilih}
              opsi={[
                { v: '', t: provinsiTerpilih ? 'Pilih kota' : 'Pilih provinsi dulu' },
                ...(provinsiTerpilih?.kota.map((c) => ({ v: c.id, t: c.nama })) ?? []),
              ]}
            />
          </Field>
          <Field label="Kecamatan" galat={galat.kecamatan}>
            <In value={alamat.kecamatan} onChange={(v) => setAlamat({ kecamatan: v })} />
          </Field>
          <Field label="Kelurahan / Desa" galat={galat.kelurahan}>
            <In value={alamat.kelurahan} onChange={(v) => setAlamat({ kelurahan: v })} />
          </Field>
          <Field label="Alamat lengkap (jalan, RT/RW, patokan)" galat={galat.alamatLengkap} full>
            <textarea
              value={alamat.alamatLengkap}
              onChange={(e) => setAlamat({ alamatLengkap: e.target.value })}
              rows={2}
              className="w-full resize-none border border-line bg-surface px-3 py-2 text-[13px] text-ink outline-none focus:border-accent"
            />
          </Field>
          <Field label="Kode pos" galat={galat.kodePos}>
            <In
              value={alamat.kodePos}
              onChange={(v) => setAlamat({ kodePos: v.replace(/\D/g, '').slice(0, 5) })}
              placeholder="44151"
              mono
            />
          </Field>
          <Field label="Catatan (opsional)">
            <In value={alamat.catatan} onChange={(v) => setAlamat({ catatan: v })} placeholder="mis. warna favorit" />
          </Field>
        </div>
      )}
    </div>
  );
}

/* ---------- Langkah 2: Pengiriman ---------- */

function StepPengiriman({
  memuat,
  galat,
  opsi,
  dipilih,
  onPilih,
  gratisOtomatis,
  gramTotal,
}: {
  memuat: boolean;
  galat: string;
  opsi: OpsiKurir[];
  dipilih: OpsiKurir | null;
  onPilih: (o: OpsiKurir) => void;
  gratisOtomatis: boolean;
  gramTotal: number;
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <h2 className="font-display text-xl font-extrabold uppercase tracking-tight text-ink">
          Pilih pengiriman
        </h2>
        <span className="mono text-[11px] uppercase tracking-widest text-ink-3">
          {(gramTotal / 1000).toFixed(1).replace('.', ',')} kg
        </span>
      </div>

      {gratisOtomatis && (
        <div className="mono mt-4 flex items-center gap-2 border border-ok/40 bg-ok/5 px-3 py-2.5 text-[11px] uppercase tracking-wider text-ok">
          <Check className="h-3.5 w-3.5" /> Belanja di atas Rp 300.000 — ongkir ditanggung toko
        </div>
      )}

      {memuat ? (
        <p className="mono mt-6 flex items-center gap-2 text-[12px] uppercase tracking-widest text-ink-3">
          <Loader2 className="h-4 w-4 animate-spin" /> Menghitung ongkir…
        </p>
      ) : galat ? (
        <p className="mono mt-6 text-[12px] uppercase tracking-wider text-danger">{galat}</p>
      ) : (
        <div className="mt-4 space-y-2">
          {opsi.map((o) => {
            const aktif = dipilih?.kode === o.kode;
            return (
              <button
                key={o.kode}
                onClick={() => onPilih(o)}
                className={`flex w-full items-center justify-between gap-4 border px-4 py-3.5 text-left transition-colors ${
                  aktif ? 'border-accent bg-accent/5' : 'border-line hover:border-ink'
                }`}
              >
                <span className="flex items-center gap-3">
                  <span
                    className={`flex h-4 w-4 items-center justify-center rounded-full border ${
                      aktif ? 'border-accent' : 'border-line-2'
                    }`}
                  >
                    {aktif && <span className="h-2 w-2 rounded-full bg-accent" />}
                  </span>
                  <span>
                    <span className="block text-[14px] font-semibold text-ink">
                      {o.kurir} <span className="text-ink-3">· {o.layanan}</span>
                    </span>
                    <span className="mono block text-[10px] uppercase tracking-wider text-ink-3">
                      Estimasi {labelEta(o)}
                    </span>
                  </span>
                </span>
                <span className="mono text-[14px] font-semibold tabular-nums text-ink">
                  {gratisOtomatis ? (
                    <span className="text-ok">Gratis</span>
                  ) : (
                    formatRupiah(o.biaya)
                  )}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ---------- Langkah 3: Voucher + Bayar ---------- */

function StepBayar({
  kodeVoucher,
  setKodeVoucher,
  terapkan,
  memuatVoucher,
  galatVoucher,
  voucherDipakai,
  hapusVoucher,
  metodeBayar,
  setMetodeBayar,
}: {
  kodeVoucher: string;
  setKodeVoucher: (v: string) => void;
  terapkan: () => void;
  memuatVoucher: boolean;
  galatVoucher: string;
  voucherDipakai: { kode: string; pesan: string } | null;
  hapusVoucher: () => void;
  metodeBayar: MetodeBayar;
  setMetodeBayar: (m: MetodeBayar) => void;
}) {
  const metode: MetodeBayar[] = ['qris', 'transfer', 'cod'];
  return (
    <div className="space-y-7">
      <div>
        <h2 className="font-display text-xl font-extrabold uppercase tracking-tight text-ink">
          Voucher
        </h2>
        {voucherDipakai ? (
          <div className="mono mt-3 flex items-center justify-between border border-ok/40 bg-ok/5 px-4 py-3">
            <span className="flex items-center gap-2 text-[12px] text-ok">
              <Ticket className="h-4 w-4" />
              <strong className="uppercase tracking-wider">{voucherDipakai.kode}</strong>
              <span className="text-ink-2">· {voucherDipakai.pesan}</span>
            </span>
            <button
              onClick={hapusVoucher}
              className="mono text-[10px] uppercase tracking-widest text-ink-3 hover:text-danger"
            >
              Hapus
            </button>
          </div>
        ) : (
          <>
            <div className="mt-3 flex gap-2">
              <input
                value={kodeVoucher}
                onChange={(e) => setKodeVoucher(e.target.value.toUpperCase())}
                onKeyDown={(e) => e.key === 'Enter' && terapkan()}
                placeholder="KODE VOUCHER"
                className="mono flex-1 border border-line bg-surface px-3 py-2.5 text-[13px] uppercase tracking-wider text-ink outline-none focus:border-accent"
              />
              <button
                onClick={terapkan}
                disabled={memuatVoucher || !kodeVoucher.trim()}
                className="mono flex items-center gap-2 bg-ink px-4 py-2.5 text-[11px] uppercase tracking-widest text-bg transition-colors hover:bg-accent hover:text-accent-ink disabled:opacity-50"
              >
                {memuatVoucher ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : 'Pakai'}
              </button>
            </div>
            {galatVoucher && (
              <p className="mono mt-2 text-[10px] uppercase tracking-wider text-danger">{galatVoucher}</p>
            )}
            <p className="mono mt-2 text-[10px] uppercase tracking-wider text-ink-3">
              Coba: KAVAE10 · ONGKIRGRATIS · POTONG25
            </p>
          </>
        )}
      </div>

      <div>
        <h2 className="font-display text-xl font-extrabold uppercase tracking-tight text-ink">
          Metode bayar
        </h2>
        <div className="mt-3 space-y-2">
          {metode.map((m) => {
            const aktif = metodeBayar === m;
            return (
              <button
                key={m}
                onClick={() => setMetodeBayar(m)}
                className={`flex w-full items-center gap-3 border px-4 py-3.5 text-left transition-colors ${
                  aktif ? 'border-accent bg-accent/5' : 'border-line hover:border-ink'
                }`}
              >
                <span
                  className={`flex h-4 w-4 items-center justify-center rounded-full border ${
                    aktif ? 'border-accent' : 'border-line-2'
                  }`}
                >
                  {aktif && <span className="h-2 w-2 rounded-full bg-accent" />}
                </span>
                <span className="text-[14px] font-semibold text-ink">{LABEL_BAYAR[m]}</span>
              </button>
            );
          })}
        </div>
        <p className="mono mt-3 text-[10px] uppercase tracking-wider text-ink-3">
          Instruksi pembayaran dikirim lewat WhatsApp setelah pesanan dibuat.
        </p>
      </div>
    </div>
  );
}

/* ---------- Langkah 4: Selesai ---------- */

function StepSelesai({ data }: { data: { order: Order; waLink: string } }) {
  const { order, waLink } = data;
  return (
    <div className="border border-line">
      <div className="border-b border-line bg-surface p-6 text-center">
        <motion.span
          initial={{ scale: 0.6, rotate: -12 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 320, damping: 16 }}
          className="mx-auto flex h-14 w-14 items-center justify-center bg-accent text-accent-ink"
        >
          <Check className="h-7 w-7" />
        </motion.span>
        <h2 className="mt-4 font-display text-2xl font-extrabold uppercase tracking-tight text-ink">
          Pesanan dibuat
        </h2>
        <p className="mono mt-1 text-[12px] uppercase tracking-widest text-ink-3">{order.nomor}</p>
      </div>

      <div className="space-y-1.5 p-6">
        <Baris k="Total tagihan" v={formatRupiah(order.total)} tebal />
        <Baris k="Metode bayar" v={LABEL_BAYAR[order.metodeBayar]} />
        <Baris k="Kirim ke" v={`${order.alamat.kota}, ${order.alamat.provinsi}`} />
        <Baris k="Kurir" v={`${order.kurir.kurir} ${order.kurir.layanan} · ${order.kurir.eta}`} />
      </div>

      <div className="border-t border-line p-6">
        <p className="text-[13px] leading-relaxed text-ink-2">
          Klik tombol di bawah untuk mengirim pesanan ke WhatsApp {`${'Kavae'}`}. Kami balas dengan
          instruksi pembayaran dan konfirmasi stok.
        </p>
        <a
          href={waLink}
          target="_blank"
          rel="noopener noreferrer"
          className="mono mt-4 flex w-full items-center justify-center gap-2 bg-ok px-5 py-4 text-[12px] font-semibold uppercase tracking-widest text-white transition-transform hover:-translate-y-0.5"
        >
          <MessageCircle className="h-4 w-4" /> Kirim pesanan ke WhatsApp
        </a>
        <Link
          href="/#katalog"
          className="mono mt-2 flex w-full items-center justify-center gap-2 border border-line px-5 py-3 text-[11px] uppercase tracking-widest text-ink-2 transition-colors hover:border-ink hover:text-ink"
        >
          Belanja lagi
        </Link>
      </div>
    </div>
  );
}

/* ---------- Ringkasan ---------- */

function RingkasanPesanan({
  items,
  subtotal,
  ongkir,
  diskon,
  total,
  kurir,
  gratisOtomatis,
  voucherDipakai,
  langkah,
}: {
  items: ReturnType<typeof useCart.getState>['items'];
  subtotal: number;
  ongkir: number;
  diskon: number;
  total: number;
  kurir: OpsiKurir | null;
  gratisOtomatis: boolean;
  voucherDipakai: { kode: string } | null;
  langkah: number;
}) {
  return (
    <div className="sticky top-20 border border-line">
      <div className="border-b border-line px-5 py-3">
        <span className="mono text-[10px] uppercase tracking-widest text-ink-3">
          Ringkasan pesanan
        </span>
      </div>
      <ul className="max-h-64 divide-y divide-line overflow-y-auto">
        {items.map((i) => (
          <li key={`${i.id}-${i.ukuran}`} className="flex gap-3 p-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={i.gambar} alt="" className="h-14 w-12 shrink-0 border border-line object-cover" />
            <div className="min-w-0 flex-1">
              <span className="block truncate font-display text-[13px] font-bold uppercase tracking-tight text-ink">
                {i.nama}
              </span>
              <span className="mono block text-[10px] uppercase tracking-wider text-ink-3">
                EUR {i.ukuran} · {i.jumlah}×
              </span>
            </div>
            <span className="mono text-[12px] tabular-nums text-ink">
              {formatRupiah(i.harga * i.jumlah)}
            </span>
          </li>
        ))}
      </ul>
      <dl className="mono space-y-2 border-t border-line px-5 py-4 text-[12px]">
        <div className="flex justify-between text-ink-3">
          <dt>Subtotal</dt>
          <dd className="tabular-nums text-ink-2">{formatRupiah(subtotal)}</dd>
        </div>
        <div className="flex justify-between text-ink-3">
          <dt>Ongkir{kurir ? ` · ${kurir.kurir}` : ''}</dt>
          <dd className="tabular-nums text-ink-2">
            {langkah < 2 ? (
              <span className="text-ink-3">dihitung nanti</span>
            ) : gratisOtomatis || ongkir === 0 ? (
              <span className="text-ok">Gratis</span>
            ) : (
              formatRupiah(ongkir)
            )}
          </dd>
        </div>
        {diskon > 0 && (
          <div className="flex justify-between text-ok">
            <dt>Diskon{voucherDipakai ? ` · ${voucherDipakai.kode}` : ''}</dt>
            <dd className="tabular-nums">-{formatRupiah(diskon)}</dd>
          </div>
        )}
        <div className="flex items-baseline justify-between border-t border-line pt-3 text-ink">
          <dt className="text-[11px] uppercase tracking-widest">Total</dt>
          <dd className="text-xl font-semibold tabular-nums">{formatRupiah(total)}</dd>
        </div>
      </dl>
    </div>
  );
}

/* ---------- Elemen kecil ---------- */

function TombolLanjut({
  label,
  onClick,
  disabled,
  loading,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  loading?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="mono group relative flex flex-1 items-center justify-center gap-2 overflow-hidden bg-ink px-5 py-3 text-[11px] font-semibold uppercase tracking-widest text-bg disabled:opacity-60"
    >
      <span className="absolute inset-0 origin-bottom scale-y-0 bg-accent transition-transform duration-300 ease-out group-enabled:group-hover:scale-y-100" />
      <span className="relative flex items-center gap-2 transition-colors group-enabled:group-hover:text-accent-ink">
        {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
        {label}
        {!loading && <ArrowRight className="h-3.5 w-3.5" />}
      </span>
    </button>
  );
}

function Baris({ k, v, tebal }: { k: string; v: string; tebal?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <span className="mono text-[11px] uppercase tracking-widest text-ink-3">{k}</span>
      <span className={`text-right text-[13px] ${tebal ? 'font-display text-lg font-extrabold text-ink' : 'text-ink-2'}`}>
        {v}
      </span>
    </div>
  );
}

function Field({
  label,
  galat,
  full,
  children,
}: {
  label: string;
  galat?: string;
  full?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className={`block ${full ? 'sm:col-span-2' : ''}`}>
      <span className="mono mb-1.5 block text-[10px] uppercase tracking-widest text-ink-3">{label}</span>
      {children}
      {galat && <span className="mono mt-1 block text-[10px] uppercase tracking-wider text-danger">{galat}</span>}
    </label>
  );
}

function In({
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
        mono ? 'mono' : ''
      }`}
    />
  );
}

function Sel({
  value,
  onChange,
  opsi,
  disabled,
}: {
  value: string;
  onChange: (v: string) => void;
  opsi: { v: string; t: string }[];
  disabled?: boolean;
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
      className="w-full appearance-none border border-line bg-surface px-3 py-2 text-[13px] text-ink outline-none focus:border-accent disabled:opacity-50"
    >
      {opsi.map((o) => (
        <option key={o.v} value={o.v}>
          {o.t}
        </option>
      ))}
    </select>
  );
}
