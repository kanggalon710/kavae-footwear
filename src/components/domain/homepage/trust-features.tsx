'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { SectionHead } from '@/components/shared/motion-primitives';
import { waLink } from '@/lib/toko';

interface Baris {
  perkara: string;
  isi: string[];
  catatan: string;
}

const BARIS: Baris[] = [
  {
    perkara: 'Pembayaran',
    isi: ['QRIS', 'GoPay', 'OVO', 'DANA', 'ShopeePay', 'VA semua bank', 'COD'],
    catatan: 'Kotak pembayaran terbuka di halaman ini, tidak pindah ke situs lain.',
  },
  {
    perkara: 'Pengiriman',
    isi: ['JNE', 'J&T', 'SiCepat', 'AnterAja'],
    catatan: 'Ongkir dihitung saat checkout sesuai alamat, bukan tarif rata.',
  },
  {
    perkara: 'Kabar pesanan',
    isi: ['WhatsApp'],
    catatan: 'Rata-rata masuk 4 menit setelah status berubah, termasuk nomor resi.',
  },
  {
    perkara: 'Tukar ukuran',
    isi: ['7 hari'],
    catatan: 'Ongkir bolak-balik kami tanggung selama sol belum kena aspal.',
  },
  {
    perkara: 'Jadwal kirim',
    isi: ['Senin–Jumat', '15.00 WIB'],
    catatan: 'Pesanan yang lunas sebelum jam itu berangkat hari yang sama dari Garut.',
  },
];

export function TrustFeatures() {
  return (
    <section id="layanan" className="border-t border-line bg-bg-alt bagian">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-10">
        <SectionHead
          label="Layanan · berlaku untuk semua pesanan"
          judul={
            <>
              Ketentuan,
              <br />
              tanpa huruf kecil
            </>
          }
          deskripsi="Lima hal yang biasanya baru ketahuan di halaman checkout. Kami taruh di sini supaya tidak ada kejutan."
        />

        <div className="mt-8 border-t border-line">
          {BARIS.map((b, i) => (
            <motion.div
              key={b.perkara}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-8%' }}
              transition={{ duration: 0.5, delay: i * 0.06, ease: [0.16, 1, 0.3, 1] }}
              className="group grid grid-cols-1 gap-3 border-b border-line py-5 transition-colors hover:bg-surface sm:grid-cols-12 sm:gap-6"
            >
              <div className="sm:col-span-3">
                <h3 className="font-display text-lg font-bold uppercase tracking-tight text-ink">
                  {b.perkara}
                </h3>
              </div>

              <div className="flex flex-wrap gap-1.5 sm:col-span-5">
                {b.isi.map((chip) => (
                  <span
                    key={chip}
                    className="mono border border-line bg-bg px-2.5 py-1 text-[11px] uppercase tracking-wider text-ink-2 transition-colors group-hover:border-line-2"
                  >
                    {chip}
                  </span>
                ))}
              </div>

              <p className="text-[13px] leading-relaxed text-ink-3 sm:col-span-4">{b.catatan}</p>
            </motion.div>
          ))}
        </div>

        {/* Ajakan tanya */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="mt-8 flex flex-col items-start justify-between gap-5 border border-line bg-ink p-6 sm:flex-row sm:items-center sm:p-7"
        >
          <div>
            <span className="mono block text-[11px] uppercase tracking-widest text-accent">
              Masih ragu soal ukuran?
            </span>
            <p className="mt-2 max-w-lg font-display text-xl font-bold uppercase leading-tight tracking-tight text-bg sm:text-2xl">
              Kirim foto kakimu di atas penggaris, kami yang tentukan ukurannya.
            </p>
          </div>
          <a
            href={waLink('Halo Kavae, saya mau tanya ukuran sebelum pesan.')}
            target="_blank"
            rel="noopener noreferrer"
            className="mono group flex shrink-0 items-center gap-2 bg-accent px-5 py-3.5 text-[12px] font-semibold uppercase tracking-widest text-accent-ink transition-transform hover:-translate-y-0.5"
          >
            Tanya lewat WhatsApp
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </a>
        </motion.div>
      </div>
    </section>
  );
}
