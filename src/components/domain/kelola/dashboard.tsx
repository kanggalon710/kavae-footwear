'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Package,
  ScrollText,
  Ticket,
  TriangleAlert,
  ArrowUpRight,
  Wallet,
  Boxes,
} from 'lucide-react';
import { useProducts, useProductsHydrated } from '@/hooks/use-products';
import { useOrders, useOrdersHydrated } from '@/hooks/use-orders';
import { useVouchers, useVouchersHydrated } from '@/hooks/use-vouchers';
import { formatRupiah } from '@/lib/catalog';
import { LABEL_STATUS, type StatusOrder } from '@/lib/order';

const AMBANG_STOK_MENIPIS = 12;

export function Dashboard() {
  const produkSiap = useProductsHydrated();
  const pesananSiap = useOrdersHydrated();
  const voucherSiap = useVouchersHydrated();
  const siap = produkSiap && pesananSiap && voucherSiap;

  const produk = useProducts((s) => s.items);
  const pesanan = useOrders((s) => s.items);
  const voucher = useVouchers((s) => s.items);

  const angka = useMemo(() => {
    const aktif = pesanan.filter((o) => o.status !== 'batal');
    return {
      omzet: aktif.reduce((n, o) => n + o.total, 0),
      jumlahPesanan: pesanan.length,
      perluDitindak: pesanan.filter(
        (o) => o.status === 'menunggu_pembayaran' || o.status === 'diproses',
      ).length,
      totalStok: produk.reduce((n, p) => n + p.stok, 0),
      nilaiKatalog: produk.reduce((n, p) => n + p.harga * p.stok, 0),
      stokMenipis: produk.filter((p) => p.stok <= AMBANG_STOK_MENIPIS),
      voucherAktif: voucher.filter((v) => v.aktif).length,
      voucherTerpakai: voucher.reduce((n, v) => n + v.terpakai, 0),
    };
  }, [produk, pesanan, voucher]);

  const perStatus = useMemo(() => {
    const hitung: Record<string, number> = {};
    for (const o of pesanan) hitung[o.status] = (hitung[o.status] ?? 0) + 1;
    return hitung;
  }, [pesanan]);

  const nilai = (v: string) => (siap ? v : '—');

  return (
    <div>
      <div className="border-b border-line pb-6">
        <h1 className="font-display text-3xl font-extrabold uppercase tracking-tight text-ink sm:text-4xl">
          Ringkasan toko
        </h1>
        <p className="mt-2 max-w-lg text-[14px] leading-relaxed text-ink-2">
          Semua angka penting Kavae dalam satu layar: penjualan, stok, dan promo yang sedang jalan.
        </p>
      </div>

      {/* Kartu utama */}
      <div className="mt-6 grid grid-cols-1 gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
        <Kartu
          ikon={<Wallet className="h-4 w-4" />}
          label="Nilai pesanan"
          nilai={nilai(formatRupiah(angka.omzet))}
          catatan="di luar pesanan batal"
        />
        <Kartu
          ikon={<ScrollText className="h-4 w-4" />}
          label="Pesanan masuk"
          nilai={nilai(String(angka.jumlahPesanan))}
          catatan={angka.perluDitindak > 0 ? `${angka.perluDitindak} perlu ditindak` : 'semua beres'}
          sorot={angka.perluDitindak > 0}
        />
        <Kartu
          ikon={<Package className="h-4 w-4" />}
          label="Produk aktif"
          nilai={nilai(String(produk.length))}
          catatan={`${angka.totalStok} pasang siap kirim`}
        />
        <Kartu
          ikon={<Ticket className="h-4 w-4" />}
          label="Voucher aktif"
          nilai={nilai(String(angka.voucherAktif))}
          catatan={`${angka.voucherTerpakai}× dipakai`}
        />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Tahap pesanan */}
        <div className="border border-line lg:col-span-7">
          <div className="flex items-center justify-between border-b border-line px-5 py-3">
            <span className="mono text-[10px] uppercase tracking-widest text-ink-3">
              Tahap pesanan
            </span>
            <Link
              href="/kelola/pesanan"
              className="mono flex items-center gap-1 text-[10px] uppercase tracking-widest text-ink-3 transition-colors hover:text-ink"
            >
              Kelola <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>

          {!siap ? (
            <p className="mono px-5 py-10 text-center text-[11px] uppercase tracking-widest text-ink-3">
              Memuat…
            </p>
          ) : angka.jumlahPesanan === 0 ? (
            <p className="px-5 py-10 text-center text-[13px] leading-relaxed text-ink-2">
              Belum ada pesanan. Begitu pembeli menyelesaikan checkout, tahapannya muncul di sini.
            </p>
          ) : (
            <ul className="divide-y divide-line">
              {(['menunggu_pembayaran', 'diproses', 'dikirim', 'selesai', 'batal'] as StatusOrder[])
                .filter((s) => (perStatus[s] ?? 0) > 0)
                .map((s) => {
                  const jml = perStatus[s] ?? 0;
                  const persen = Math.round((jml / angka.jumlahPesanan) * 100);
                  return (
                    <li key={s} className="flex items-center gap-4 px-5 py-3">
                      <span className="mono w-40 shrink-0 text-[11px] uppercase tracking-wider text-ink-2">
                        {LABEL_STATUS[s]}
                      </span>
                      <span className="h-1.5 flex-1 bg-line">
                        <motion.span
                          className="block h-full bg-accent"
                          initial={{ width: 0 }}
                          animate={{ width: `${persen}%` }}
                          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                        />
                      </span>
                      <span className="mono w-8 shrink-0 text-right text-[12px] tabular-nums text-ink">
                        {jml}
                      </span>
                    </li>
                  );
                })}
            </ul>
          )}
        </div>

        {/* Stok menipis */}
        <div className="border border-line lg:col-span-5">
          <div className="flex items-center justify-between border-b border-line px-5 py-3">
            <span className="mono flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-ink-3">
              <TriangleAlert className="h-3.5 w-3.5 text-accent" /> Stok menipis
            </span>
            <Link
              href="/kelola/produk"
              className="mono flex items-center gap-1 text-[10px] uppercase tracking-widest text-ink-3 transition-colors hover:text-ink"
            >
              Kelola <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>

          {!siap ? (
            <p className="mono px-5 py-10 text-center text-[11px] uppercase tracking-widest text-ink-3">
              Memuat…
            </p>
          ) : angka.stokMenipis.length === 0 ? (
            <p className="px-5 py-10 text-center text-[13px] leading-relaxed text-ink-2">
              Semua stok masih di atas {AMBANG_STOK_MENIPIS} pasang.
            </p>
          ) : (
            <ul className="divide-y divide-line">
              {angka.stokMenipis.map((p) => (
                <li key={p.id} className="flex items-center gap-3 px-5 py-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.gambar} alt="" className="h-10 w-9 shrink-0 border border-line object-cover" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-semibold text-ink">{p.nama}</span>
                    <span className="mono block text-[10px] uppercase tracking-wider text-ink-3">
                      {p.id}
                    </span>
                  </span>
                  <span
                    className={`mono shrink-0 text-[13px] tabular-nums ${
                      p.stok === 0 ? 'text-danger' : 'text-accent-text'
                    }`}
                  >
                    {p.stok === 0 ? 'habis' : `${p.stok} sisa`}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Nilai persediaan */}
      <div className="mt-6 flex flex-col items-start justify-between gap-4 border border-line bg-surface p-5 sm:flex-row sm:items-center">
        <span className="flex items-center gap-3">
          <Boxes className="h-5 w-5 shrink-0 text-accent" />
          <span>
            <span className="mono block text-[10px] uppercase tracking-widest text-ink-3">
              Nilai persediaan
            </span>
            <span className="mono text-xl font-semibold tabular-nums text-ink">
              {nilai(formatRupiah(angka.nilaiKatalog))}
            </span>
          </span>
        </span>
        <p className="max-w-md text-[12px] leading-relaxed text-ink-3">
          Harga jual dikali stok yang ada. Angka ini ikut turun otomatis setiap pesanan baru masuk.
        </p>
      </div>
    </div>
  );
}

function Kartu({
  ikon,
  label,
  nilai,
  catatan,
  sorot,
}: {
  ikon: React.ReactNode;
  label: string;
  nilai: string;
  catatan: string;
  sorot?: boolean;
}) {
  return (
    <div className="bg-bg px-5 py-5">
      <span className="mono flex items-center gap-2 text-[10px] uppercase tracking-widest text-ink-3">
        <span className={sorot ? 'text-accent' : 'text-ink-3'}>{ikon}</span>
        {label}
      </span>
      <span className="mono mt-2 block text-2xl font-semibold tabular-nums text-ink">{nilai}</span>
      <span
        className={`mono mt-1 block text-[10px] uppercase tracking-wider ${
          sorot ? 'text-accent-text' : 'text-ink-3'
        }`}
      >
        {catatan}
      </span>
    </div>
  );
}
