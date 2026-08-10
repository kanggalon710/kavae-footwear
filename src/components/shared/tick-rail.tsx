'use client';

import React, { useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';

/**
 * Rel penggaris: motif pembatas antar bagian.
 * Skala bergerak mendatar mengikuti scroll, seperti meteran yang ditarik.
 */
export function TickRail({ dari = 0 }: { dari?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const kurangiGerak = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const x = useTransform(scrollYProgress, [0, 1], ['0px', '-140px']);

  const tanda = Array.from({ length: 90 }, (_, i) => dari + i);

  return (
    <div ref={ref} className="relative h-14 overflow-hidden border-y border-line bg-bg-alt">
      <motion.div
        className="absolute inset-y-0 left-0 flex items-end"
        style={kurangiGerak ? undefined : { x }}
      >
        {tanda.map((n) => {
          const besar = n % 10 === 0;
          const sedang = n % 5 === 0;
          return (
            <div key={n} className="relative flex h-full w-[26px] shrink-0 items-end justify-start">
              <span
                className={
                  besar
                    ? 'block w-px bg-accent'
                    : sedang
                      ? 'block w-px bg-line-2'
                      : 'block w-px bg-line-2/60'
                }
                style={{ height: besar ? '60%' : sedang ? '38%' : '22%' }}
              />
              {besar && (
                <span className="mono absolute left-[5px] top-2 text-[10px] tracking-wider text-ink-3">
                  {n}
                </span>
              )}
            </div>
          );
        })}
      </motion.div>
    </div>
  );
}
