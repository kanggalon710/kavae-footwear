'use client';

import React, { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { SectionHead } from '@/components/shared/motion-primitives';

interface Ulasan {
  nama: string;
  kota: string;
  produk: string;
  panjangKaki: number;
  ukuran: number;
  tanggal: string;
  nilai: number;
  isi: string;
}

const ULASAN: Ulasan[] = [
  {
    nama: 'Rian Prasetya',
    kota: 'Surabaya',
    produk: 'Sandal Slop Cognac',
    panjangKaki: 26.5,
    ukuran: 42,
    tanggal: '18 Juli 2026',
    nilai: 5,
    isi: 'Ukur pakai penggaris di web, keluar angka 42, dan memang pas. Kulitnya tebal dan masih wangi samak waktu dibuka. Dipakai dua minggu, warnanya mulai gelap di bagian tekukan.',
  },
  {
    nama: 'Budi Kurniawan',
    kota: 'Bandung',
    produk: 'Sneaker Kanvas Vulkanisir',
    panjangKaki: 25.8,
    ukuran: 41,
    tanggal: '12 Juli 2026',
    nilai: 5,
    isi: 'Kaki saya lebar, jadi saya pilih opsi lebar dan naik satu ukuran. Hasilnya pas, tidak menggigit di jari kelingking. Jahitan sol rapi, tidak ada lem yang meleber.',
  },
  {
    nama: 'Dimas Anggara',
    kota: 'Jakarta',
    produk: 'Loafer Penny Heritage',
    panjangKaki: 27.2,
    ukuran: 43,
    tanggal: '5 Juli 2026',
    nilai: 5,
    isi: 'Awalnya salah ukur, minta tukar ke 43 dan ongkirnya benar-benar ditanggung. Prosesnya empat hari, dikabari lewat WhatsApp tiap status berubah. Sepatunya sendiri sudah dipakai ngantor tiap hari.',
  },
];

const SEBARAN = [
  { bintang: 5, jumlah: 528 },
  { bintang: 4, jumlah: 51 },
  { bintang: 3, jumlah: 11 },
  { bintang: 2, jumlah: 3 },
  { bintang: 1, jumlah: 1 },
];

const TOTAL = SEBARAN.reduce((n, s) => n + s.jumlah, 0);

function Nilai({ n }: { n: number }) {
  return (
    <span className="flex gap-0.5" aria-label={`${n} dari 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <span
          key={i}
          className="block h-2 w-2"
          style={{ background: i <= n ? 'var(--accent)' : 'var(--line)' }}
        />
      ))}
    </span>
  );
}

export function CustomerReviews() {
  const ref = useRef<HTMLDivElement>(null);
  const terlihat = useInView(ref, { once: true, margin: '-15%' });

  return (
    <section id="ulasan" className="border-t border-line bagian">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-10">
        <SectionHead
          label={`Ulasan · ${TOTAL} pembeli terverifikasi`}
          judul={
            <>
              Pertanyaannya
              <br />
              selalu sama
            </>
          }
          deskripsi="“Ukurannya pas nggak?” Jadi tiap ulasan di bawah ini kami tampilkan lengkap dengan panjang kaki dan ukuran yang akhirnya dibeli."
        />

        <div ref={ref} className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Ringkasan nilai */}
          <div className="lg:col-span-4">
            <div className="border border-line bg-surface p-6">
              <div className="flex items-end gap-3">
                <span className="mono text-6xl font-semibold leading-none tracking-tighter text-ink">
                  4,9
                </span>
                <span className="mono pb-2 text-sm text-ink-3">/ 5,0</span>
              </div>

              <div className="mt-6 space-y-2">
                {SEBARAN.map((s, i) => (
                  <div key={s.bintang} className="flex items-center gap-3">
                    <span className="mono w-3 text-[11px] tabular-nums text-ink-3">
                      {s.bintang}
                    </span>
                    <div className="h-1.5 flex-1 bg-line">
                      <motion.div
                        className="h-full"
                        style={{ background: s.bintang >= 4 ? 'var(--accent)' : 'var(--line-2)' }}
                        initial={{ width: 0 }}
                        animate={terlihat ? { width: `${(s.jumlah / TOTAL) * 100}%` } : {}}
                        transition={{ duration: 0.8, delay: 0.15 + i * 0.08, ease: [0.16, 1, 0.3, 1] }}
                      />
                    </div>
                    <span className="mono w-9 text-right text-[11px] tabular-nums text-ink-3">
                      {s.jumlah}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-6 border-t border-line pt-4">
                <span className="mono block text-[11px] uppercase tracking-widest text-ink-3">
                  Minta tukar ukuran
                </span>
                <span className="mono mt-1 block text-2xl font-semibold tabular-nums text-ink">
                  3,1%
                </span>
                <p className="mt-2 text-[12px] leading-relaxed text-ink-3">
                  Dari 594 pesanan, 18 orang menukar ukuran. Semuanya selesai tanpa biaya tambahan.
                </p>
              </div>
            </div>
          </div>

          {/* Kartu ulasan */}
          <div className="grid grid-cols-1 gap-px bg-line lg:col-span-8">
            {ULASAN.map((u, i) => (
              <motion.article
                key={u.nama}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-10%' }}
                transition={{ duration: 0.6, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
                className="bg-bg p-5"
              >
                <div className="flex items-center justify-between gap-4">
                  <Nilai n={u.nilai} />
                  <span className="mono text-[11px] uppercase tracking-widest text-ink-3">
                    {u.tanggal}
                  </span>
                </div>

                <p className="mt-3 text-[15px] leading-relaxed text-ink-2">{u.isi}</p>

                <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
                  <span>
                    <span className="block text-[13px] font-semibold text-ink">{u.nama}</span>
                    <span className="mono block text-[11px] uppercase tracking-wider text-ink-3">
                      {u.kota} · {u.produk}
                    </span>
                  </span>
                  <span className="mono flex items-center gap-2 border border-line px-2.5 py-1.5 text-[11px] tabular-nums text-ink-2">
                    kaki {u.panjangKaki.toFixed(1).replace('.', ',')} cm
                    <span className="text-accent">→</span>
                    <span className="font-semibold text-ink">EUR {u.ukuran}</span>
                  </span>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
