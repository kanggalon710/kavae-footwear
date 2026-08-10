'use client';

import React, { useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { FootRuler } from './foot-ruler';
import { EASE_KELUAR } from '@/components/shared/motion-primitives';

const BARIS_JUDUL = ['Ukur dulu.', 'Baru pesan.'];

const ANGKA = [
  { nilai: '4.900+', label: 'pasang terkirim' },
  { nilai: '12', label: 'bengkel mitra' },
  { nilai: '0%', label: 'komisi marketplace' },
  { nilai: '7 hari', label: 'tukar ukuran' },
];

export function HeroSection() {
  const ref = useRef<HTMLElement>(null);
  const kurangiGerak = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const fotoY = useTransform(scrollYProgress, [0, 1], ['0%', '14%']);
  const judulY = useTransform(scrollYProgress, [0, 1], ['0%', '-30%']);
  const judulOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0]);

  return (
    <section ref={ref} id="beranda" className="relative overflow-hidden border-b border-line">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-10">
        {/* Judul besar */}
        <motion.div
          className="pb-7 pt-8 sm:pt-10 lg:pb-8 lg:pt-10"
          style={kurangiGerak ? undefined : { y: judulY, opacity: judulOpacity }}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-2"
          >
            <span className="mono flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-ink-3">
              <span className="inline-block h-1.5 w-1.5 bg-accent" />
              Sukaregang · Tarogong · Garut Kota
            </span>
            <span className="hidden h-px flex-1 stitch sm:block" style={{ minWidth: 60 }} />
            <span className="mono text-[11px] uppercase tracking-[0.2em] text-ink-3">
              Menjahit sejak 1978
            </span>
          </motion.div>

          <h1 className="display-xl text-[clamp(2.6rem,7.2vw,5.75rem)]">
            {BARIS_JUDUL.map((baris, i) => (
              <span key={baris} className="block overflow-hidden">
                <motion.span
                  className="block"
                  initial={kurangiGerak ? false : { y: '108%', rotate: 2 }}
                  animate={{ y: '0%', rotate: 0 }}
                  transition={{ duration: 1.05, delay: 0.1 + i * 0.11, ease: EASE_KELUAR }}
                >
                  {i === 1 ? (
                    <>
                      Baru <span className="text-accent">pesan.</span>
                    </>
                  ) : (
                    baris
                  )}
                </motion.span>
              </span>
            ))}
          </h1>
        </motion.div>

        {/* Foto + alat ukur */}
        <div className="grid grid-cols-1 gap-6 pb-14 lg:grid-cols-12 lg:gap-8">
          <motion.div
            className="relative order-2 overflow-hidden lg:order-1 lg:col-span-7"
            initial={kurangiGerak ? false : { clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            transition={{ duration: 1.1, delay: 0.28, ease: EASE_KELUAR }}
          >
            <div className="relative aspect-[16/11] w-full overflow-hidden bg-surface lg:aspect-[16/10]">
              <motion.img
                src="/images/gen_workshop.jpg"
                alt="Bengkel pengrajin sepatu kulit dengan rak berisi acuan kayu"
                className="h-[118%] w-full object-cover"
                style={kurangiGerak ? undefined : { y: fotoY }}
                fetchPriority="high"
              />
              <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/70 to-transparent" />

              <div className="absolute bottom-0 left-0 right-0 flex flex-wrap items-end justify-between gap-4 p-4 sm:p-6">
                <p className="mono max-w-xs text-[11px] leading-relaxed text-white/80">
                  Rak acuan kayu di bengkel mitra kami. Satu acuan dipakai berulang selama belasan
                  tahun.
                </p>
                <a
                  href="#proses"
                  className="mono group flex items-center gap-2 border border-white/40 px-3 py-2 text-[11px] uppercase tracking-widest text-white transition-colors hover:border-accent hover:bg-accent hover:text-accent-ink"
                >
                  Lihat prosesnya
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </a>
              </div>
            </div>
          </motion.div>

          <motion.div
            className="order-1 flex flex-col gap-5 lg:order-2 lg:col-span-5"
            initial={kurangiGerak ? false : { opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.42, ease: EASE_KELUAR }}
          >
            <p className="max-w-lg text-[15px] leading-relaxed text-ink-2">
              Salah ukuran adalah alasan nomor satu orang batal beli sepatu online. Jadi
              penggarisnya kami taruh di depan.
            </p>

            <FootRuler />

            <div className="flex flex-wrap items-center gap-3">
              <a
                href="#katalog"
                className="group relative flex-1 overflow-hidden bg-ink px-5 py-4 text-center text-[12px] font-semibold uppercase tracking-[0.15em] text-bg sm:flex-none"
              >
                <span className="absolute inset-0 origin-bottom scale-y-0 bg-accent transition-transform duration-300 ease-out group-hover:scale-y-100" />
                <span className="relative transition-colors group-hover:text-accent-ink">
                  Lihat katalog
                </span>
              </a>
              <a
                href="#ulasan"
                className="mono flex items-center gap-2 px-2 py-4 text-[12px] uppercase tracking-widest text-ink-3 underline decoration-line underline-offset-[6px] transition-colors hover:text-ink hover:decoration-accent"
              >
                Baca 594 ulasan
              </a>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Deret angka */}
      <div className="border-t border-line bg-bg-alt">
        <div className="mx-auto grid max-w-[1400px] grid-cols-2 divide-x divide-line md:grid-cols-4">
          {ANGKA.map((a, i) => (
            <motion.div
              key={a.label}
              className="px-4 py-6 sm:px-6"
              initial={kurangiGerak ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.55, delay: i * 0.06, ease: EASE_KELUAR }}
            >
              <span className="mono block text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
                {a.nilai}
              </span>
              <span className="mono mt-1 block text-[11px] uppercase tracking-widest text-ink-3">
                {a.label}
              </span>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Petunjuk gulir */}
      <motion.div
        className="pointer-events-none absolute bottom-24 left-1/2 hidden -translate-x-1/2 lg:block"
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 1, 1, 0], y: [0, 8, 8, 16] }}
        transition={{ duration: 2.6, repeat: Infinity, repeatDelay: 1.4, ease: 'easeInOut' }}
      >
        <ArrowDown className="h-4 w-4 text-ink-3" />
      </motion.div>
    </section>
  );
}
