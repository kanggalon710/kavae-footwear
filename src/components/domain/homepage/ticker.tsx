'use client';

import React from 'react';

const KABAR = [
  'Gratis ongkir di atas Rp 300.000',
  'Tukar ukuran 7 hari',
  'QRIS · GoPay · VA · COD',
  'Dijahit tangan di Garut',
  'Status pesanan masuk WhatsApp',
  'Tanpa komisi marketplace',
];

/** Pita kabar berjalan, meniru papan lari di toko. */
export function Ticker() {
  const isi = [...KABAR, ...KABAR];

  return (
    <div className="group relative flex overflow-hidden border-y border-line bg-ink py-3">
      <div className="flex animate-marquee whitespace-nowrap group-hover:[animation-play-state:paused] motion-reduce:animate-none">
        {isi.map((teks, i) => (
          <span
            key={i}
            className="mono flex items-center gap-6 px-6 text-[11px] uppercase tracking-[0.2em] text-bg"
          >
            <span className="inline-block h-1 w-1 shrink-0 bg-accent" />
            {teks}
          </span>
        ))}
      </div>
    </div>
  );
}
