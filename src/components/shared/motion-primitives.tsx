'use client';

import React from 'react';
import { motion, useReducedMotion, type Variants } from 'framer-motion';

export const EASE_KELUAR = [0.16, 1, 0.3, 1] as const;

/**
 * Buka tirai ke atas: teks tersingkap dari bawah seperti stempel yang diangkat.
 * Dipakai untuk judul dan blok teks.
 */
export function Reveal({
  children,
  delay = 0,
  className,
  as = 'div',
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  as?: 'div' | 'span' | 'h1' | 'h2' | 'h3' | 'p' | 'li';
}) {
  const kurangiGerak = useReducedMotion();
  const Komponen = motion[as] as typeof motion.div;

  if (kurangiGerak) {
    const Statis = as as React.ElementType;
    return <Statis className={className}>{children}</Statis>;
  }

  return (
    <Komponen
      className={className}
      initial={{ clipPath: 'inset(0 0 105% 0)', y: 14, opacity: 0 }}
      whileInView={{ clipPath: 'inset(0 0 -5% 0)', y: 0, opacity: 1 }}
      viewport={{ once: true, margin: '-12% 0px -12% 0px' }}
      transition={{ duration: 0.85, delay, ease: EASE_KELUAR }}
    >
      {children}
    </Komponen>
  );
}

/** Foto tersingkap dari kiri sambil zoom-out pelan. */
export function RevealImage({
  src,
  alt,
  className,
  imgClassName,
  delay = 0,
  priority,
}: {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  delay?: number;
  priority?: boolean;
}) {
  const kurangiGerak = useReducedMotion();

  return (
    <motion.div
      className={`overflow-hidden ${className ?? ''}`}
      initial={kurangiGerak ? false : { clipPath: 'inset(0 100% 0 0)' }}
      whileInView={{ clipPath: 'inset(0 0% 0 0)' }}
      viewport={{ once: true, margin: '-10% 0px' }}
      transition={{ duration: 1, delay, ease: EASE_KELUAR }}
    >
      <motion.img
        src={src}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        className={`h-full w-full object-cover ${imgClassName ?? ''}`}
        initial={kurangiGerak ? false : { scale: 1.16 }}
        whileInView={{ scale: 1 }}
        viewport={{ once: true, margin: '-10% 0px' }}
        transition={{ duration: 1.5, delay, ease: EASE_KELUAR }}
      />
    </motion.div>
  );
}

export const wadahBertahap: Variants = {
  sembunyi: {},
  tampil: { transition: { staggerChildren: 0.07, delayChildren: 0.05 } },
};

export const anakBertahap: Variants = {
  sembunyi: { opacity: 0, y: 18 },
  tampil: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE_KELUAR } },
};

/** Judul bagian: label mono + nomor urut + garis pemisah. */
export function SectionHead({
  label,
  judul,
  deskripsi,
  aksi,
}: {
  label: string;
  judul: React.ReactNode;
  deskripsi?: string;
  aksi?: React.ReactNode;
}) {
  return (
    <div className="border-b border-line pb-5 sm:pb-6">
      <Reveal className="eyebrow mb-4 block">{label}</Reveal>
      <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <Reveal as="h2" className="display-xl text-[clamp(1.9rem,4.4vw,3.25rem)]">
            {judul}
          </Reveal>
          {deskripsi && (
            <Reveal delay={0.08} className="mt-4 max-w-xl text-[15px] leading-relaxed text-ink-2">
              {deskripsi}
            </Reveal>
          )}
        </div>
        {aksi && <div className="shrink-0">{aksi}</div>}
      </div>
    </div>
  );
}
