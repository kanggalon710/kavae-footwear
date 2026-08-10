'use client';

import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MessageCircle, X } from 'lucide-react';
import { TOKO } from '@/lib/toko';

const NOMOR = TOKO.teleponInternasional;

export function WhatsAppButton() {
  const [tampil, setTampil] = useState(false);
  const [terbuka, setTerbuka] = useState(false);

  useEffect(() => {
    const onScroll = () => setTampil(window.scrollY > 600);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const pesan = [
    { label: 'Tanya ukuran', teks: 'Halo, saya mau tanya ukuran sebelum pesan.' },
    { label: 'Cek stok', teks: 'Halo, saya mau cek stok model tertentu.' },
    { label: 'Lacak pesanan', teks: 'Halo, saya mau melacak pesanan saya.' },
  ];

  return (
    <div className="fixed bottom-5 right-4 z-40 flex flex-col items-end gap-2 sm:bottom-6 sm:right-6">
      <AnimatePresence>
        {terbuka && tampil && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="w-60 border border-line bg-bg shadow-xl"
          >
            <div className="border-b border-line px-4 py-3">
              <span className="mono block text-[10px] uppercase tracking-widest text-ink-3">
                Balasan rata-rata
              </span>
              <span className="mono text-[13px] font-semibold text-ink">8 menit · jam kerja</span>
            </div>
            <div className="flex flex-col">
              {pesan.map((p) => (
                <a
                  key={p.label}
                  href={`https://wa.me/${NOMOR}?text=${encodeURIComponent(p.teks)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mono border-b border-line px-4 py-3 text-left text-[12px] uppercase tracking-wider text-ink-2 transition-colors last:border-b-0 hover:bg-surface hover:text-ink"
                >
                  {p.label}
                </a>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {tampil && (
          <motion.button
            initial={{ opacity: 0, scale: 0.6, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.6, y: 20 }}
            transition={{ type: 'spring', stiffness: 380, damping: 26 }}
            onClick={() => setTerbuka((v) => !v)}
            className="relative flex items-center gap-2 bg-ok px-4 py-3.5 text-white shadow-lg"
            aria-label={terbuka ? 'Tutup pilihan WhatsApp' : 'Hubungi kami lewat WhatsApp'}
            aria-expanded={terbuka}
          >
            <span className="absolute inset-0 animate-ping bg-ok/40 [animation-duration:2.6s] motion-reduce:hidden" />
            <span className="relative flex items-center gap-2">
              {terbuka ? <X className="h-4 w-4" /> : <MessageCircle className="h-4 w-4" />}
              <span className="mono hidden text-[11px] font-semibold uppercase tracking-widest sm:block">
                {terbuka ? 'Tutup' : 'WhatsApp'}
              </span>
            </span>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
