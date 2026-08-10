'use client';

import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ScrollText, MessageCircle, ChevronDown, ArrowRight, Trash2 } from 'lucide-react';
import { useOrders, useOrdersHydrated } from '@/hooks/use-orders';
import { formatRupiah } from '@/lib/catalog';
import {
  LABEL_BAYAR,
  LABEL_STATUS,
  URUTAN_STATUS,
  linkWaOrder,
  type Order,
  type StatusOrder,
} from '@/lib/order';
import { waLink } from '@/lib/toko';

const WARNA_STATUS: Record<StatusOrder, string> = {
  menunggu_pembayaran: 'var(--accent)',
  diproses: 'var(--leather)',
  dikirim: 'var(--ink-2)',
  selesai: 'var(--ok)',
  batal: 'var(--danger)',
};

const SARINGAN: { nilai: StatusOrder | 'semua'; label: string }[] = [
  { nilai: 'semua', label: 'Semua' },
  { nilai: 'menunggu_pembayaran', label: 'Menunggu bayar' },
  { nilai: 'diproses', label: 'Diproses' },
  { nilai: 'dikirim', label: 'Dikirim' },
  { nilai: 'selesai', label: 'Selesai' },
  { nilai: 'batal', label: 'Batal' },
];

export function OrderManager() {
  const hydrated = useOrdersHydrated();
  const items = useOrders((s) => s.items);
  const ubahStatus = useOrders((s) => s.ubahStatus);
  const hapus = useOrders((s) => s.hapus);

  const [saring, setSaring] = useState<StatusOrder | 'semua'>('semua');
  const [terbuka, setTerbuka] = useState<string | null>(null);

  const daftar = useMemo(
    () => (saring === 'semua' ? items : items.filter((o) => o.status === saring)),
    [items, saring],
  );

  const omzet = useMemo(
    () => items.filter((o) => o.status !== 'batal').reduce((n, o) => n + o.total, 0),
    [items],
  );
  const perluDitindak = items.filter(
    (o) => o.status === 'menunggu_pembayaran' || o.status === 'diproses',
  ).length;

  return (
    <div>
      <div className="border-b border-line pb-6">
        <h1 className="font-display text-3xl font-extrabold uppercase tracking-tight text-ink sm:text-4xl">
          Pesanan masuk
        </h1>
        <p className="mt-2 max-w-lg text-[14px] leading-relaxed text-ink-2">
          Semua pesanan yang dibuat dari halaman checkout, lengkap dengan alamat dan rinciannya.
        </p>
      </div>

      {/* Angka ringkas */}
      <div className="mt-6 grid grid-cols-1 gap-px border border-line bg-line sm:grid-cols-3">
        <Statistik label="Total pesanan" nilai={hydrated ? String(items.length) : '—'} />
        <Statistik label="Perlu ditindak" nilai={hydrated ? String(perluDitindak) : '—'} sorot={perluDitindak > 0} />
        <Statistik label="Nilai pesanan" nilai={hydrated ? formatRupiah(omzet) : '—'} />
      </div>

      {/* Saringan status */}
      <div className="mt-5 flex flex-wrap gap-1">
        {SARINGAN.map((s) => {
          const aktif = saring === s.nilai;
          const jumlah =
            s.nilai === 'semua' ? items.length : items.filter((o) => o.status === s.nilai).length;
          return (
            <button
              key={s.nilai}
              onClick={() => setSaring(s.nilai)}
              className={`mono flex items-center gap-1.5 border px-3 py-2 text-[11px] uppercase tracking-widest transition-colors ${
                aktif
                  ? 'border-ink bg-ink text-bg'
                  : 'border-line text-ink-3 hover:border-ink hover:text-ink'
              }`}
            >
              {s.label}
              <span className={aktif ? 'text-accent' : 'text-ink-3/60'}>{jumlah}</span>
            </button>
          );
        })}
      </div>

      {/* Daftar */}
      <div className="mt-5 overflow-hidden border border-line">
        {!hydrated ? (
          <div className="mono px-4 py-16 text-center text-[12px] uppercase tracking-widest text-ink-3">
            Memuat pesanan…
          </div>
        ) : daftar.length === 0 ? (
          <div className="px-4 py-16 text-center">
            <ScrollText className="mx-auto h-8 w-8 text-ink-3" />
            <p className="mono mt-3 text-[12px] uppercase tracking-widest text-ink-3">
              {items.length === 0 ? 'Belum ada pesanan masuk' : 'Tidak ada pesanan di saringan ini'}
            </p>
            {items.length === 0 && (
              <p className="mx-auto mt-2 max-w-sm text-[13px] leading-relaxed text-ink-2">
                Pesanan dari halaman checkout akan muncul di sini beserta alamat kirim dan
                rincian pembayarannya.
              </p>
            )}
          </div>
        ) : (
          <ul className="divide-y divide-line">
            {daftar.map((o) => (
              <li key={o.nomor}>
                <button
                  onClick={() => setTerbuka(terbuka === o.nomor ? null : o.nomor)}
                  className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-surface"
                  aria-expanded={terbuka === o.nomor}
                >
                  <span
                    className="h-8 w-1 shrink-0"
                    style={{ background: WARNA_STATUS[o.status] }}
                    aria-hidden
                  />
                  <span className="min-w-0 flex-1">
                    <span className="mono block text-[13px] font-semibold text-ink">{o.nomor}</span>
                    <span className="mono block truncate text-[10px] uppercase tracking-wider text-ink-3">
                      {o.alamat.nama} · {o.alamat.kota} · {tanggalSingkat(o.tanggal)}
                    </span>
                  </span>
                  <span className="hidden sm:block">
                    <LencanaStatus status={o.status} />
                  </span>
                  <span className="mono shrink-0 text-[13px] font-semibold tabular-nums text-ink">
                    {formatRupiah(o.total)}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-ink-3 transition-transform ${
                      terbuka === o.nomor ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                <AnimatePresence initial={false}>
                  {terbuka === o.nomor && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden border-t border-line bg-surface"
                    >
                      <RincianOrder
                        order={o}
                        onUbahStatus={(s) => ubahStatus(o.nomor, s)}
                        onHapus={() => {
                          if (confirm(`Hapus pesanan ${o.nomor} dari daftar?`)) {
                            hapus(o.nomor);
                            setTerbuka(null);
                          }
                        }}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            ))}
          </ul>
        )}
      </div>

      <p className="mono mt-4 text-[10px] uppercase leading-relaxed tracking-wider text-ink-3">
        Pesanan tersimpan di perangkat ini. Setelah database terhubung, daftar ini berlaku untuk
        semua perangkat dan tim toko.
      </p>
    </div>
  );
}

function RincianOrder({
  order,
  onUbahStatus,
  onHapus,
}: {
  order: Order;
  onUbahStatus: (s: StatusOrder) => void;
  onHapus: () => void;
}) {
  const idx = URUTAN_STATUS.indexOf(order.status);
  const berikutnya = idx >= 0 && idx < URUTAN_STATUS.length - 1 ? URUTAN_STATUS[idx + 1] : null;

  return (
    <div className="grid grid-cols-1 gap-6 p-5 lg:grid-cols-2">
      {/* Barang + uang */}
      <div>
        <span className="mono mb-2 block text-[10px] uppercase tracking-widest text-ink-3">
          Barang
        </span>
        <ul className="divide-y divide-line border border-line bg-bg">
          {order.items.map((it) => (
            <li key={`${it.id}-${it.ukuran}`} className="flex items-center justify-between gap-3 px-3 py-2.5">
              <span className="min-w-0">
                <span className="block truncate text-[13px] font-semibold text-ink">{it.nama}</span>
                <span className="mono block text-[10px] uppercase tracking-wider text-ink-3">
                  {it.id} · EUR {it.ukuran} · {it.jumlah}×
                </span>
              </span>
              <span className="mono shrink-0 text-[12px] tabular-nums text-ink-2">
                {formatRupiah(it.harga * it.jumlah)}
              </span>
            </li>
          ))}
        </ul>

        <dl className="mono mt-3 space-y-1.5 text-[12px]">
          <Baris k="Subtotal" v={formatRupiah(order.subtotal)} />
          <Baris k={`Ongkir · ${order.kurir.kurir} ${order.kurir.layanan}`} v={order.ongkir === 0 ? 'Gratis' : formatRupiah(order.ongkir)} />
          {order.diskon > 0 && (
            <Baris
              k={`Diskon${order.kodeVoucher ? ` · ${order.kodeVoucher}` : ''}`}
              v={`-${formatRupiah(order.diskon)}`}
              hijau
            />
          )}
          <div className="flex items-baseline justify-between border-t border-line pt-2 text-ink">
            <dt className="text-[11px] uppercase tracking-widest">Total</dt>
            <dd className="text-lg font-semibold tabular-nums">{formatRupiah(order.total)}</dd>
          </div>
          <Baris k="Metode bayar" v={LABEL_BAYAR[order.metodeBayar]} />
        </dl>
      </div>

      {/* Alamat + tindakan */}
      <div className="flex flex-col">
        <span className="mono mb-2 block text-[10px] uppercase tracking-widest text-ink-3">
          Alamat kirim
        </span>
        <address className="border border-line bg-bg p-3 text-[13px] not-italic leading-relaxed text-ink-2">
          <strong className="block text-ink">{order.alamat.nama}</strong>
          <span className="mono block text-[12px] text-ink-3">{order.alamat.telepon}</span>
          <span className="mt-1.5 block">{order.alamat.alamatLengkap}</span>
          <span className="block">
            {order.alamat.kelurahan}, {order.alamat.kecamatan}
          </span>
          <span className="block">
            {order.alamat.kota}, {order.alamat.provinsi} {order.alamat.kodePos}
          </span>
          {order.alamat.catatan && (
            <span className="mt-1.5 block border-t border-line pt-1.5 text-[12px] text-ink-3">
              Catatan: {order.alamat.catatan}
            </span>
          )}
        </address>

        <span className="mono mb-2 mt-4 block text-[10px] uppercase tracking-widest text-ink-3">
          Status
        </span>
        <div className="flex flex-wrap items-center gap-2">
          <LencanaStatus status={order.status} />
          {berikutnya && (
            <button
              onClick={() => onUbahStatus(berikutnya)}
              className="mono flex items-center gap-1.5 border border-ink px-3 py-2 text-[10px] uppercase tracking-widest text-ink transition-colors hover:bg-ink hover:text-bg"
            >
              Tandai {LABEL_STATUS[berikutnya]} <ArrowRight className="h-3 w-3" />
            </button>
          )}
          {order.status !== 'batal' && order.status !== 'selesai' && (
            <button
              onClick={() => onUbahStatus('batal')}
              className="mono border border-line px-3 py-2 text-[10px] uppercase tracking-widest text-ink-3 transition-colors hover:border-danger hover:text-danger"
            >
              Batalkan
            </button>
          )}
        </div>

        <div className="mt-auto flex flex-wrap gap-2 pt-4">
          <a
            href={waLink(
              `Halo ${order.alamat.nama}, pesanan ${order.nomor} kami kabari ya.`,
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="mono flex items-center gap-2 bg-ok px-3 py-2.5 text-[10px] uppercase tracking-widest text-white transition-transform hover:-translate-y-0.5"
          >
            <MessageCircle className="h-3.5 w-3.5" /> Hubungi pembeli
          </a>
          <a
            href={linkWaOrder(order)}
            target="_blank"
            rel="noopener noreferrer"
            className="mono flex items-center gap-2 border border-line px-3 py-2.5 text-[10px] uppercase tracking-widest text-ink-2 transition-colors hover:border-ink hover:text-ink"
          >
            Salinan rincian
          </a>
          <button
            onClick={onHapus}
            className="mono flex items-center gap-2 border border-line px-3 py-2.5 text-[10px] uppercase tracking-widest text-ink-3 transition-colors hover:border-danger hover:text-danger"
          >
            <Trash2 className="h-3.5 w-3.5" /> Hapus
          </button>
        </div>
      </div>
    </div>
  );
}

function LencanaStatus({ status }: { status: StatusOrder }) {
  return (
    <span
      className="mono inline-flex items-center gap-1.5 border px-2.5 py-1 text-[10px] uppercase tracking-widest"
      style={{ borderColor: WARNA_STATUS[status], color: WARNA_STATUS[status] }}
    >
      <span className="inline-block h-1.5 w-1.5" style={{ background: WARNA_STATUS[status] }} />
      {LABEL_STATUS[status]}
    </span>
  );
}

function Baris({ k, v, hijau }: { k: string; v: string; hijau?: boolean }) {
  return (
    <div className={`flex justify-between gap-4 ${hijau ? 'text-ok' : 'text-ink-3'}`}>
      <dt>{k}</dt>
      <dd className={`tabular-nums ${hijau ? '' : 'text-ink-2'}`}>{v}</dd>
    </div>
  );
}

function Statistik({ label, nilai, sorot }: { label: string; nilai: string; sorot?: boolean }) {
  return (
    <div className="bg-bg px-4 py-4">
      <span className="mono block text-[10px] uppercase tracking-widest text-ink-3">{label}</span>
      <span
        className={`mono mt-1 block text-xl font-semibold tabular-nums ${
          sorot ? 'text-accent-text' : 'text-ink'
        }`}
      >
        {nilai}
      </span>
    </div>
  );
}

/** Tanggal ringkas gaya Indonesia, mis. 6 Agu 2026. */
function tanggalSingkat(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}
