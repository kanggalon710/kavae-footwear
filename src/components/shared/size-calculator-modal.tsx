'use client';

import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { FootRuler } from '@/components/domain/homepage/foot-ruler';

const TABEL = [
  { eur: 38, cm: 24.0 },
  { eur: 39, cm: 24.7 },
  { eur: 40, cm: 25.3 },
  { eur: 41, cm: 26.0 },
  { eur: 42, cm: 26.7 },
  { eur: 43, cm: 27.3 },
  { eur: 44, cm: 28.0 },
  { eur: 45, cm: 28.7 },
];

export function SizeCalculatorModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-6">
          <motion.div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Panduan ukuran"
            className="relative z-10 max-h-[92vh] w-full max-w-xl overflow-y-auto border border-line bg-bg"
            initial={{ opacity: 0, y: 26, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.99 }}
            transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-bg px-5 py-4">
              <div>
                <span className="eyebrow block">Panduan ukuran</span>
                <h3 className="mt-1 font-display text-xl font-extrabold uppercase tracking-tight text-ink">
                  Cari ukuranmu
                </h3>
              </div>
              <button
                onClick={onClose}
                className="p-2 text-ink-3 transition-colors hover:text-ink"
                aria-label="Tutup"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-6 p-5">
              <FootRuler compact />

              <div>
                <span className="eyebrow mb-3 block">Tabel konversi</span>
                <div className="grid grid-cols-4 border-l border-t border-line sm:grid-cols-8">
                  {TABEL.map((baris) => (
                    <div
                      key={baris.eur}
                      className="border-b border-r border-line px-2 py-3 text-center"
                    >
                      <span className="mono block text-base font-semibold text-ink">
                        {baris.eur}
                      </span>
                      <span className="mono mt-0.5 block text-[10px] text-ink-3">
                        {baris.cm.toFixed(1)}
                      </span>
                    </div>
                  ))}
                </div>
                <p className="mono mt-2 text-[10px] uppercase tracking-widest text-ink-3">
                  EUR / panjang kaki dalam cm
                </p>
              </div>

              <div className="border border-line bg-surface p-4 text-[13px] leading-relaxed text-ink-2">
                <span className="mono mb-1.5 block text-[11px] uppercase tracking-widest text-accent-text">
                  Kalau tetap tidak pas
                </span>
                Tukar ukuran gratis dalam 7 hari, ongkir bolak-balik kami yang tanggung. Sol belum
                boleh kena aspal, sisanya kami tidak rewel.
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
