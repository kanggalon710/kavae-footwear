'use client';

import React, { useCallback, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { SectionHead } from '@/components/shared/motion-primitives';

interface Tahap {
  judul: string;
  durasi: string;
  gambar: string;
  teks: string;
  detail: string;
}

const TAHAP: Tahap[] = [
  {
    judul: 'Pilih kulit',
    durasi: '3 hari',
    gambar: '/images/leather_raw.jpg',
    teks: 'Kulit datang dari penyamak di Garut, lalu disortir lembar per lembar.',
    detail: 'Bekas gigitan serangga dan goresan kawat pagar disisihkan ke tumpukan lain.',
  },
  {
    judul: 'Potong pola',
    durasi: '2 jam',
    gambar: '/images/gen_last.jpg',
    teks: 'Pola dipotong pakai pisau tangan mengikuti bentuk acuan kayu.',
    detail: 'Bukan mesin press, supaya potongan sisa masih cukup besar untuk model kecil.',
  },
  {
    judul: 'Jahit sol',
    durasi: '6 jam',
    gambar: '/images/gen_hands.jpg',
    teks: 'Benang lilin ditarik dari dua arah lewat satu lubang yang sama.',
    detail: 'Kalau satu sisi benang putus, sisi lain masih memegang. Lem hanya penahan sementara.',
  },
  {
    judul: 'Semir & periksa',
    durasi: '90 menit',
    gambar: '/images/artisan_crafting.jpg',
    teks: 'Disemir bertingkat sampai ujungnya gelap, lalu diperiksa satu per satu.',
    detail: 'Jahitan, sol, dan panjang bagian dalam dicek ulang di acuan sebelum dikemas.',
  },
];

export function CraftProcess() {
  const relRef = useRef<HTMLDivElement>(null);
  const [progres, setProgres] = useState(0);

  const onScroll = useCallback(() => {
    const el = relRef.current;
    if (!el) return;
    const maks = el.scrollWidth - el.clientWidth;
    setProgres(maks > 0 ? el.scrollLeft / maks : 0);
  }, []);

  const geser = (arah: 1 | -1) => {
    const el = relRef.current;
    if (!el) return;
    el.scrollBy({ left: arah * (el.clientWidth * 0.8), behavior: 'smooth' });
  };

  return (
    <section id="proses" className="border-y border-line bg-bg-alt bagian">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-10">
        <SectionHead
          label="Proses · 4 tahap · total 4 hari kerja"
          judul={
            <>
              Empat tahap
              <br />
              sebelum dikirim
            </>
          }
          deskripsi="Urutannya tidak bisa dibalik, dan tidak ada tahap yang dilewat kalau pesanan sedang menumpuk."
          aksi={
            <div className="hidden gap-1 md:flex">
              <button
                onClick={() => geser(-1)}
                className="border border-line p-3 text-ink-2 transition-colors hover:border-accent hover:text-ink"
                aria-label="Tahap sebelumnya"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button
                onClick={() => geser(1)}
                className="border border-line p-3 text-ink-2 transition-colors hover:border-accent hover:text-ink"
                aria-label="Tahap berikutnya"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          }
        />
      </div>

      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-10">
        <div
          ref={relRef}
          onScroll={onScroll}
          className="no-scrollbar mt-8 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth pb-2"
        >
          {TAHAP.map((t, i) => (
            <motion.article
              key={t.judul}
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-10%' }}
              transition={{ duration: 0.6, delay: i * 0.07, ease: [0.16, 1, 0.3, 1] }}
              className="group w-[85vw] shrink-0 snap-start border border-line bg-bg sm:w-[420px]"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-surface">
                <img
                  src={t.gambar}
                  alt={t.judul}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-105"
                />
                <div className="absolute left-0 top-0 flex items-stretch">
                  <span className="mono flex items-center bg-ink px-3 py-2 text-[11px] font-semibold tracking-widest text-bg">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="mono flex items-center bg-accent px-3 py-2 text-[11px] font-semibold tracking-widest text-accent-ink">
                    {t.durasi}
                  </span>
                </div>
              </div>

              <div className="space-y-3 p-5">
                <h3 className="font-display text-2xl font-extrabold uppercase tracking-tight text-ink">
                  {t.judul}
                </h3>
                <p className="text-[14px] leading-relaxed text-ink-2">{t.teks}</p>
                <p className="border-t border-line pt-3 text-[13px] leading-relaxed text-ink-3">
                  {t.detail}
                </p>
              </div>
            </motion.article>
          ))}
        </div>
      </div>

      {/* Rel kemajuan gulir mendatar */}
      <div className="mx-auto mt-6 max-w-[1400px] px-4 sm:px-6 lg:px-10">
        <div className="relative h-px w-full bg-line">
          <motion.div
            className="absolute inset-y-0 left-0 bg-accent"
            style={{ width: `${Math.max(progres * 100, 4)}%` }}
            transition={{ duration: 0.1 }}
          />
        </div>
        <p className="mono mt-3 text-[10px] uppercase tracking-widest text-ink-3 md:hidden">
          Geser ke samping untuk tahap berikutnya
        </p>
      </div>
    </section>
  );
}
