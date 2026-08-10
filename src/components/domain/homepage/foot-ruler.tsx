'use client';

import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check } from 'lucide-react';
import { cmKeEur, formatCm, RENTANG_CM } from '@/lib/catalog';
import { useCart } from '@/hooks/use-cart';

const MM_MIN = Math.round(RENTANG_CM.min * 10);
const MM_MAX = Math.round(RENTANG_CM.max * 10);

/**
 * Penggaris kaki: alat utama halaman ini.
 * Geser penanda sepanjang skala, angka ukuran EUR berubah langsung.
 */
export function FootRuler({ compact = false }: { compact?: boolean }) {
  const [mm, setMm] = useState(265);
  const [lebar, setLebar] = useState(false);
  const [tersimpan, setTersimpan] = useState(false);
  const setUkuranKamu = useCart((s) => s.setUkuranKamu);
  const kurangiGerak = useReducedMotion();

  const cm = mm / 10;
  const eur = cmKeEur(cm, lebar);

  const tanda = useMemo(
    () => Array.from({ length: MM_MAX - MM_MIN + 1 }, (_, i) => MM_MIN + i),
    [],
  );

  const persen = ((mm - MM_MIN) / (MM_MAX - MM_MIN)) * 100;

  function simpan() {
    setUkuranKamu(eur);
    setTersimpan(true);
    window.setTimeout(() => setTersimpan(false), 2600);
  }

  return (
    <div className="border border-line bg-surface">
      {/* Kepala alat */}
      <div className="flex items-center justify-between border-b border-line px-4 py-3 sm:px-5">
        <span className="eyebrow">Penggaris kaki</span>
        <span className="mono text-[11px] text-ink-3">tumit → ujung jempol</span>
      </div>

      <div className="px-4 pb-4 pt-5 sm:px-5">
        {/* Bacaan besar */}
        <div className="flex items-end justify-between gap-4">
          <div>
            <span className="eyebrow block">Ukuran kamu</span>
            <div className="flex items-baseline gap-2">
              <span className="mono pt-1 text-[13px] font-medium text-ink-3">EUR</span>
              <div className="relative h-[3.1rem] overflow-hidden sm:h-[3.6rem]">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={eur}
                    initial={kurangiGerak ? false : { y: '100%', opacity: 0 }}
                    animate={{ y: '0%', opacity: 1 }}
                    exit={kurangiGerak ? { opacity: 0 } : { y: '-100%', opacity: 0 }}
                    transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
                    className="mono block text-[3rem] font-semibold leading-none tracking-tighter text-ink sm:text-[3.5rem]"
                  >
                    {eur}
                  </motion.span>
                </AnimatePresence>
              </div>
            </div>
          </div>

          <div className="pb-2 text-right">
            <span className="eyebrow block">Panjang kaki</span>
            <span className="mono text-2xl font-medium tabular-nums text-accent-text">
              {formatCm(cm)}
              <span className="text-sm text-ink-3"> cm</span>
            </span>
          </div>
        </div>

        {/* Skala */}
        <div className="relative mt-6 select-none pb-6">
          <div className="flex h-14 items-end justify-between">
            {tanda.map((n) => {
              const besar = n % 10 === 0;
              const sedang = n % 5 === 0;
              const aktif = n <= mm;
              return (
                <div key={n} className="relative flex items-end justify-center">
                  <span
                    className="block w-[2px] transition-colors duration-150"
                    style={{
                      height: besar ? 38 : sedang ? 21 : 12,
                      background: aktif ? 'var(--accent)' : 'var(--line-2)',
                    }}
                  />
                  {besar && (
                    <span className="mono absolute -bottom-5 text-[10px] tabular-nums text-ink-3">
                      {n / 10}
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {/* Garis dasar */}
          <span className="absolute inset-x-0 bottom-6 block h-px bg-line-2" />

          {/* Penanda geser */}
          <div
            className="pointer-events-none absolute bottom-6 top-0 z-10 flex w-0 flex-col items-center"
            style={{ left: `${persen}%` }}
          >
            <span className="mono -translate-x-1/2 whitespace-nowrap bg-ink px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-bg">
              {formatCm(cm)}
            </span>
            <span className="-mt-px h-full w-[3px] bg-ink" />
          </div>

          <input
            type="range"
            className="ruler-slider absolute inset-x-0 bottom-6 top-0 z-20 w-full"
            min={MM_MIN}
            max={MM_MAX}
            step={1}
            value={mm}
            onChange={(e) => setMm(Number(e.target.value))}
            aria-label="Panjang kaki dalam sentimeter"
            aria-valuetext={`${formatCm(cm)} sentimeter, ukuran EUR ${eur}`}
          />
        </div>

        {/* Bentuk kaki + simpan */}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <span className="mono text-[11px] uppercase tracking-widest text-ink-3">Kaki</span>
            <div className="relative flex border border-line">
              {[
                { nilai: false, label: 'Normal' },
                { nilai: true, label: 'Lebar' },
              ].map((opsi) => (
                <button
                  key={opsi.label}
                  onClick={() => setLebar(opsi.nilai)}
                  className="relative px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider"
                >
                  {lebar === opsi.nilai && (
                    <motion.span
                      layoutId={compact ? 'bentuk-kaki-modal' : 'bentuk-kaki-hero'}
                      className="absolute inset-0 bg-ink"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    />
                  )}
                  <span className={`relative ${lebar === opsi.nilai ? 'text-bg' : 'text-ink-3'}`}>
                    {opsi.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={simpan}
            className="group relative flex items-center justify-center gap-2 overflow-hidden border border-ink px-4 py-2.5 text-[11px] font-semibold uppercase tracking-widest text-ink"
          >
            <span className="absolute inset-0 origin-left scale-x-0 bg-accent transition-transform duration-300 ease-out group-hover:scale-x-100" />
            <span className="relative flex items-center gap-2 transition-colors group-hover:text-accent-ink">
              {tersimpan ? <Check className="h-3.5 w-3.5" /> : null}
              {tersimpan ? 'Ukuran disimpan' : 'Pakai ukuran ini'}
            </span>
          </button>
        </div>

        <p className="mt-4 border-t border-line pt-3 text-[12px] leading-relaxed text-ink-3">
          Injak kertas, tandai tumit dan ujung jempol, lalu ukur jaraknya. Kalau di antara dua
          ukuran, ambil yang lebih besar.
        </p>
      </div>
    </div>
  );
}
