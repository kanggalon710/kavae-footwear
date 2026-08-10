'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { SectionHead, RevealImage } from '@/components/shared/motion-primitives';
import { formatRupiah } from '@/lib/catalog';

interface Bagian {
  label: string;
  nilai: number;
  warna: string;
}

interface Jalur {
  nama: string;
  catatan: string;
  total: number;
  bagian: Bagian[];
}

const SKALA = 315000;

const JALUR: Jalur[] = [
  {
    nama: 'Lewat marketplace besar',
    catatan: 'Harga dinaikkan dulu supaya komisi dan iklan tertutup.',
    total: 315000,
    bagian: [
      { label: 'Bahan & upah jahit', nilai: 148000, warna: 'var(--leather)' },
      { label: 'Komisi & iklan platform', nilai: 63000, warna: 'var(--danger)' },
      { label: 'Kemasan & kirim', nilai: 32000, warna: 'var(--line-2)' },
      { label: 'Sisa untuk bengkel', nilai: 72000, warna: 'var(--accent)' },
    ],
  },
  {
    nama: 'Langsung dari bengkel',
    catatan: 'Tidak ada yang perlu ditutup, jadi harganya turun.',
    total: 249000,
    bagian: [
      { label: 'Bahan & upah jahit', nilai: 148000, warna: 'var(--leather)' },
      { label: 'Komisi & iklan platform', nilai: 0, warna: 'var(--danger)' },
      { label: 'Kemasan & kirim', nilai: 22000, warna: 'var(--line-2)' },
      { label: 'Sisa untuk bengkel', nilai: 79000, warna: 'var(--accent)' },
    ],
  },
];

function AngkaNaik({ target, aktif }: { target: number; aktif: boolean }) {
  const [nilai, setNilai] = useState(0);
  const kurangiGerak = useReducedMotion();

  useEffect(() => {
    if (!aktif) return;
    if (kurangiGerak) {
      setNilai(target);
      return;
    }
    let raf = 0;
    const durasi = 1100;
    const mulai = performance.now();
    const langkah = (waktu: number) => {
      const t = Math.min((waktu - mulai) / durasi, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      setNilai(Math.round(target * eased));
      if (t < 1) raf = requestAnimationFrame(langkah);
    };
    raf = requestAnimationFrame(langkah);
    return () => cancelAnimationFrame(raf);
  }, [aktif, target, kurangiGerak]);

  return <>{formatRupiah(nilai)}</>;
}

export function ArtisanStory() {
  const ref = useRef<HTMLDivElement>(null);
  const terlihat = useInView(ref, { once: true, margin: '-20%' });

  return (
    <section id="harga" className="bagian">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-10">
        <SectionHead
          label="Harga jujur · rincian satu pasang sandal"
          judul={
            <>
              Ke mana
              <br />
              uangmu pergi
            </>
          }
          deskripsi="Angka di bawah ini untuk satu pasang Sandal Slop Cognac. Kami pakai rincian yang sama untuk semua model."
        />

        <div ref={ref} className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Diagram */}
          <div className="space-y-9 lg:col-span-8">
            {JALUR.map((jalur, ji) => (
              <div key={jalur.nama}>
                <div className="mb-4 flex flex-wrap items-end justify-between gap-3 border-b border-line pb-3">
                  <div>
                    <span
                      className={`mono flex items-center gap-2 text-[11px] uppercase tracking-widest ${
                        ji === 1 ? 'text-accent-text' : 'text-ink-3'
                      }`}
                    >
                      <span
                        className="inline-block h-1.5 w-1.5"
                        style={{ background: ji === 1 ? 'var(--accent)' : 'var(--line-2)' }}
                      />
                      {jalur.nama}
                    </span>
                    <p className="mt-1.5 text-[13px] text-ink-3">{jalur.catatan}</p>
                  </div>
                  <span className="mono text-2xl font-semibold tabular-nums text-ink sm:text-3xl">
                    <AngkaNaik target={jalur.total} aktif={terlihat} />
                  </span>
                </div>

                {/* Batang bertumpuk */}
                <div className="flex h-14 w-full gap-px" style={{ maxWidth: '100%' }}>
                  {jalur.bagian
                    .filter((b) => b.nilai > 0)
                    .map((b, i) => (
                      <motion.div
                        key={b.label}
                        className="group relative h-full"
                        style={{ background: b.warna }}
                        initial={{ width: 0 }}
                        animate={terlihat ? { width: `${(b.nilai / SKALA) * 100}%` } : { width: 0 }}
                        transition={{
                          duration: 0.9,
                          delay: 0.25 + ji * 0.25 + i * 0.09,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        title={`${b.label}: ${formatRupiah(b.nilai)}`}
                      />
                    ))}
                  <motion.div
                    className="h-full border border-dashed border-line"
                    initial={{ width: 0 }}
                    animate={
                      terlihat
                        ? { width: `${((SKALA - jalur.total) / SKALA) * 100}%` }
                        : { width: 0 }
                    }
                    transition={{ duration: 0.9, delay: 0.6 + ji * 0.25, ease: [0.16, 1, 0.3, 1] }}
                  />
                </div>

                {/* Keterangan warna */}
                <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-4">
                  {jalur.bagian.map((b) => (
                    <div key={b.label} className="flex items-start gap-2">
                      <span
                        className="mt-1 inline-block h-2 w-2 shrink-0"
                        style={{
                          background: b.nilai > 0 ? b.warna : 'transparent',
                          border: b.nilai > 0 ? 'none' : '1px dashed var(--line-2)',
                        }}
                      />
                      <span className="leading-tight">
                        <span className="mono block text-[11px] tabular-nums text-ink">
                          {b.nilai > 0 ? formatRupiah(b.nilai) : 'Rp 0'}
                          <span className="ml-1.5 text-ink-3">
                            {Math.round((b.nilai / jalur.total) * 100)}%
                          </span>
                        </span>
                        <span className="mono block text-[10px] uppercase tracking-wider text-ink-3">
                          {b.label}
                        </span>
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}

            {/* Kesimpulan */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={terlihat ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.7, delay: 1.2 }}
              className="grid grid-cols-1 divide-y divide-line border border-line bg-surface sm:grid-cols-2 sm:divide-x sm:divide-y-0"
            >
              <div className="p-5">
                <span className="mono block text-[11px] uppercase tracking-widest text-ink-3">
                  Kamu bayar lebih murah
                </span>
                <span className="mono mt-1 block text-3xl font-semibold tabular-nums text-ink">
                  <AngkaNaik target={66000} aktif={terlihat} />
                </span>
              </div>
              <div className="p-5">
                <span className="mono block text-[11px] uppercase tracking-widest text-ink-3">
                  Bengkel terima lebih banyak
                </span>
                <span className="mono mt-1 block text-3xl font-semibold tabular-nums text-accent-text">
                  <AngkaNaik target={7000} aktif={terlihat} />
                </span>
              </div>
            </motion.div>
          </div>

          {/* Foto + catatan */}
          <div className="lg:col-span-4">
            <RevealImage
              src="/images/gen_hands.jpg"
              alt="Tangan pengrajin menarik benang lilin melalui kulit"
              className="aspect-[4/3] w-full bg-surface lg:aspect-[5/4]"
            />
            <div className="mt-4 border-l-2 border-accent pl-4">
              <p className="text-[15px] leading-relaxed text-ink-2">
                Komisi 15–20% bukan angka kecil buat bengkel yang mengerjakan 40 pasang seminggu.
                Selisih itulah yang kami pindahkan ke dua tempat: harga yang kamu bayar, dan upah
                yang mereka terima.
              </p>
              <p className="mono mt-4 text-[11px] uppercase tracking-widest text-ink-3">
                Pak Tarya · Bengkel Sukaregang, Garut · mitra sejak 2019
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
