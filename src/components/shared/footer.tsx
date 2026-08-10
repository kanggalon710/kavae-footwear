'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUp } from 'lucide-react';
import Link from 'next/link';
import { TOKO, telHref, waLink } from '@/lib/toko';

const KOLOM = [
  {
    judul: 'Katalog',
    tautan: [
      { label: 'Sendal kulit', href: '/#katalog' },
      { label: 'Sneaker kanvas', href: '/#katalog' },
      { label: 'Loafer', href: '/#katalog' },
      { label: 'Boot kerja', href: '/#katalog' },
    ],
  },
  {
    judul: 'Bantuan',
    tautan: [
      { label: 'Panduan ukuran', href: '/#beranda' },
      { label: 'Tukar & kembali', href: '/#layanan' },
      { label: 'Lokasi toko', href: '/#lokasi' },
      { label: 'Hubungi kami', href: waLink('Halo Kavae, saya mau tanya produk.') },
    ],
  },
  {
    judul: 'Toko',
    tautan: [
      { label: 'Cara kami menjahit', href: '/#proses' },
      { label: 'Rincian harga', href: '/#harga' },
      { label: 'Ulasan pembeli', href: '/#ulasan' },
      { label: 'Kelola produk', href: '/kelola' },
    ],
  },
];

const BAYAR = ['QRIS', 'GoPay', 'OVO', 'DANA', 'ShopeePay', 'BCA VA', 'Mandiri VA', 'COD'];

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-line bg-bg">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-10 py-14 lg:grid-cols-12 lg:gap-8">
          {/* Identitas */}
          <div className="lg:col-span-4">
            <div className="flex items-center gap-2.5">
              <img src="/icon.svg" alt="" width={32} height={32} />
              <span className="leading-none">
                <span className="block font-display text-base font-extrabold uppercase tracking-tight text-ink">
                  Kavae
                </span>
                <span className="mono block text-[9px] uppercase tracking-[0.28em] text-ink-3">
                  Footwear · Garut
                </span>
              </span>
            </div>

            <p className="mt-5 max-w-sm text-[14px] leading-relaxed text-ink-2">
              Sepatu dan sandal kulit asli yang dijahit tangan di sentra kulit Sukaregang, Garut.
              Kami kirim langsung dari bengkel, tanpa perantara.
            </p>

            <address className="mono mt-6 space-y-1 text-[11px] not-italic uppercase tracking-wider text-ink-3">
              <span className="block">{TOKO.alamat.jalan}</span>
              <span className="block">
                Kel. {TOKO.alamat.kelurahan}, Kec. {TOKO.alamat.kecamatan}
              </span>
              <span className="block">
                Kab. {TOKO.alamat.kabupaten}, {TOKO.alamat.provinsi} {TOKO.alamat.kodePos}
              </span>
              <a
                href={telHref}
                className="mt-2 inline-block text-accent-text underline decoration-line underline-offset-4 hover:decoration-accent"
              >
                {TOKO.teleponTampil}
              </a>
            </address>
          </div>

          {/* Tautan */}
          {KOLOM.map((k) => (
            <nav key={k.judul} className="lg:col-span-2">
              <h4 className="mono mb-4 text-[11px] uppercase tracking-[0.18em] text-ink">
                {k.judul}
              </h4>
              <ul className="space-y-2.5">
                {k.tautan.map((t) => (
                  <li key={t.label}>
                    <a
                      href={t.href}
                      className="group flex items-center gap-1.5 text-[13px] text-ink-3 transition-colors hover:text-ink"
                    >
                      <span className="h-px w-0 bg-accent transition-all duration-300 group-hover:w-3" />
                      {t.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          {/* Pembayaran */}
          <div className="lg:col-span-2">
            <h4 className="mono mb-4 text-[11px] uppercase tracking-[0.18em] text-ink">
              Pembayaran
            </h4>
            <div className="flex flex-wrap gap-1">
              {BAYAR.map((b) => (
                <span
                  key={b}
                  className="mono border border-line px-2 py-1 text-[10px] uppercase tracking-wider text-ink-3"
                >
                  {b}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Cap air */}
        <div className="relative select-none border-t border-line pt-6" aria-hidden>
          <motion.span
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
            className="display-xl block text-[15vw] leading-[0.8] text-line"
          >
            Kavae
          </motion.span>
        </div>

        <div className="flex flex-col items-start justify-between gap-3 border-t border-line py-6 sm:flex-row sm:items-center">
          <span className="mono text-[10px] uppercase tracking-widest text-ink-3">
            © 2026 Kavae Footwear · Dijahit di Garut, Indonesia
          </span>
          <div className="flex items-center gap-6">
            <Link
              href="/kelola"
              className="mono text-[10px] uppercase tracking-widest text-ink-3 hover:text-ink"
            >
              Kelola produk
            </Link>
            <a
              href="#beranda"
              className="mono group flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-ink-3 hover:text-ink"
            >
              Ke atas
              <ArrowUp className="h-3 w-3 transition-transform group-hover:-translate-y-0.5" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
