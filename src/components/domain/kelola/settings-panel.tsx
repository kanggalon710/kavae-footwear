'use client';

import React, { useEffect, useState } from 'react';
import { Check, X, MapPin, Phone, Clock, Truck, CreditCard, Database, FileCode } from 'lucide-react';
import { TOKO, alamatSatuBaris, mapsArahHref, telHref } from '@/lib/toko';
import { AMBANG_GRATIS_ONGKIR } from '@/hooks/use-cart';
import { formatRupiah } from '@/lib/catalog';
import { ASAL_KOTA } from '@/lib/ongkir';

/** Sumber data tiap bagian: mana yang sudah nyata, mana yang masih lokal. */
const SISTEM = [
  {
    ikon: <Database className="h-4 w-4" />,
    nama: 'Katalog produk',
    sumber: 'Penyimpanan browser (localStorage)',
    global: false,
  },
  {
    ikon: <Database className="h-4 w-4" />,
    nama: 'Voucher',
    sumber: 'Penyimpanan browser (localStorage)',
    global: false,
  },
  {
    ikon: <Database className="h-4 w-4" />,
    nama: 'Pesanan',
    sumber: 'Penyimpanan browser (localStorage)',
    global: false,
  },
  {
    ikon: <Truck className="h-4 w-4" />,
    nama: 'Hitung ongkir',
    sumber: 'Tarif patokan per zona (/api/ongkir)',
    global: true,
  },
  {
    ikon: <CreditCard className="h-4 w-4" />,
    nama: 'Pembayaran',
    sumber: 'Konfirmasi manual lewat WhatsApp',
    global: true,
  },
  {
    ikon: <FileCode className="h-4 w-4" />,
    nama: 'Login admin',
    sumber: 'Cookie httpOnly + middleware',
    global: true,
  },
];

export function SettingsPanel({ catatanKeamanan }: { catatanKeamanan?: React.ReactNode }) {
  const [asal, setAsal] = useState('');

  useEffect(() => {
    setAsal(window.location.origin);
  }, []);

  return (
    <div>
      <div className="border-b border-line pb-6">
        <h1 className="font-display text-3xl font-extrabold uppercase tracking-tight text-ink sm:text-4xl">
          Pengaturan toko
        </h1>
        <p className="mt-2 max-w-lg text-[14px] leading-relaxed text-ink-2">
          Informasi lengkap yang dipakai di seluruh situs: alamat, kontak, ketentuan kirim, dan
          sumber data tiap bagian.
        </p>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Identitas toko */}
        <div className="border border-line lg:col-span-7">
          <Kepala judul="Identitas & kontak" />
          <dl className="divide-y divide-line">
            <BarisData k="Nama toko" v={TOKO.namaLengkap} />
            <BarisData k="Tagline" v={TOKO.tagline} />
            <BarisData
              k="Alamat"
              v={alamatSatuBaris}
              aksi={{ label: 'Buka peta', href: mapsArahHref, eksternal: true }}
              ikon={<MapPin className="h-3.5 w-3.5" />}
            />
            <BarisData
              k="Telepon / WhatsApp"
              v={TOKO.teleponTampil}
              aksi={{ label: 'Telepon', href: telHref }}
              ikon={<Phone className="h-3.5 w-3.5" />}
            />
            <BarisData
              k="Jam buka"
              v={TOKO.jam.map((j) => `${j.hari}: ${j.tutup ? `${j.buka}–${j.tutup}` : j.buka}`).join(' · ')}
              ikon={<Clock className="h-3.5 w-3.5" />}
            />
            <BarisData k="Domain terdaftar" v={TOKO.domain} />
            <BarisData k="Alamat situs sekarang" v={asal || '—'} />
          </dl>
          <div className="border-t border-line bg-surface px-5 py-3">
            <p className="mono text-[10px] uppercase leading-relaxed tracking-wider text-ink-3">
              Semua data ini bersumber dari satu berkas: <span className="text-ink">src/lib/toko.ts</span>.
              Ubah di sana, footer, peta, dan data SEO ikut berubah.
            </p>
          </div>
        </div>

        {/* Ketentuan penjualan */}
        <div className="border border-line lg:col-span-5">
          <Kepala judul="Ketentuan penjualan" />
          <dl className="divide-y divide-line">
            <BarisData k="Kota asal kirim" v={ASAL_KOTA} />
            <BarisData k="Gratis ongkir mulai" v={formatRupiah(AMBANG_GRATIS_ONGKIR)} />
            <BarisData k="Kurir tersedia" v="JNE · J&T · SiCepat · AnterAja" />
            <BarisData k="Metode bayar" v="QRIS/e-wallet · Transfer VA · COD" />
            <BarisData k="Tukar ukuran" v="7 hari, ongkir balik ditanggung toko" />
          </dl>
          <div className="border-t border-line bg-surface px-5 py-3">
            <p className="mono text-[10px] uppercase leading-relaxed tracking-wider text-ink-3">
              Ambang gratis ongkir diatur di <span className="text-ink">src/hooks/use-cart.ts</span>,
              tarif kurir di <span className="text-ink">src/lib/ongkir.ts</span>.
            </p>
          </div>
        </div>
      </div>

      {/* Status sistem */}
      <div className="mt-6 border border-line">
        <Kepala judul="Sumber data & status sistem" />
        <ul className="divide-y divide-line">
          {SISTEM.map((s) => (
            <li key={s.nama} className="flex flex-wrap items-center gap-3 px-5 py-3">
              <span className="shrink-0 text-ink-3">{s.ikon}</span>
              <span className="min-w-0 flex-1">
                <span className="block text-[13px] font-semibold text-ink">{s.nama}</span>
                <span className="mono block text-[10px] uppercase tracking-wider text-ink-3">
                  {s.sumber}
                </span>
              </span>
              <span
                className={`mono inline-flex shrink-0 items-center gap-1.5 border px-2.5 py-1 text-[10px] uppercase tracking-widest ${
                  s.global
                    ? 'border-ok/50 text-ok'
                    : 'border-accent/50 text-accent-text'
                }`}
              >
                {s.global ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                {s.global ? 'Berlaku global' : 'Per perangkat'}
              </span>
            </li>
          ))}
        </ul>
        <div className="border-t border-line bg-surface px-5 py-4">
          <p className="text-[13px] leading-relaxed text-ink-2">
            Bagian bertanda <strong className="text-accent-text">Per perangkat</strong> hanya tersimpan
            di browser ini — pengunjung lain belum melihat perubahannya. Hubungkan database
            (Supabase) supaya katalog, voucher, dan pesanan berlaku untuk semua orang dan seluruh
            tim toko. Titik sambungnya sudah disiapkan di setiap endpoint.
          </p>
        </div>
      </div>

      {/* Kesiapan rilis — dirender di server, sandi tidak ikut ke browser */}
      {catatanKeamanan}

      {/* Akun admin */}
      <div className="mt-6 border border-line">
        <Kepala judul="Akun admin" />
        <dl className="divide-y divide-line">
          <BarisData k="Cara masuk" v="Username + kata sandi di /masuk" />
          <BarisData k="Masa sesi" v="12 jam, lalu diminta masuk lagi" />
          <BarisData k="Ganti kredensial" v="Variabel KAVAE_ADMIN_USER & KAVAE_ADMIN_PASSWORD_HASH di server" />
        </dl>
        <div className="border-t border-line bg-surface px-5 py-4">
          <p className="text-[13px] leading-relaxed text-ink-2">
            Saat ini satu akun pemilik. Rencana multi-akun (staf toko) dan akun pembeli dengan OTP
            WhatsApp ada di berkas <span className="mono text-ink">AUTH-PRD.md</span>.
          </p>
        </div>
      </div>
    </div>
  );
}

function Kepala({ judul }: { judul: string }) {
  return (
    <div className="border-b border-line px-5 py-3">
      <span className="mono text-[10px] uppercase tracking-widest text-ink-3">{judul}</span>
    </div>
  );
}

function BarisData({
  k,
  v,
  aksi,
  ikon,
}: {
  k: string;
  v: string;
  aksi?: { label: string; href: string; eksternal?: boolean };
  ikon?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1 px-5 py-3 sm:flex-row sm:items-baseline sm:gap-4">
      <dt className="mono flex shrink-0 items-center gap-1.5 text-[10px] uppercase tracking-widest text-ink-3 sm:w-48">
        {ikon}
        {k}
      </dt>
      <dd className="min-w-0 flex-1 text-[13px] leading-relaxed text-ink-2">
        {v}
        {aksi && (
          <a
            href={aksi.href}
            target={aksi.eksternal ? '_blank' : undefined}
            rel={aksi.eksternal ? 'noopener noreferrer' : undefined}
            className="mono ml-2 whitespace-nowrap text-[10px] uppercase tracking-widest text-accent-text underline decoration-line underline-offset-4 hover:decoration-accent"
          >
            {aksi.label}
          </a>
        )}
      </dd>
    </div>
  );
}
