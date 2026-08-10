'use client';

import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import { ShoppingBag, Menu, X, Sun, Moon, Ruler } from 'lucide-react';
import { useCart } from '@/hooks/use-cart';
import { useTheme } from '@/hooks/use-theme';
import { SizeCalculatorModal } from './size-calculator-modal';

const TAUTAN = [
  { href: '#katalog', label: 'Katalog' },
  { href: '#proses', label: 'Proses' },
  { href: '#harga', label: 'Harga jujur' },
  { href: '#ulasan', label: 'Ulasan' },
  { href: '#lokasi', label: 'Lokasi' },
];

export function Navbar() {
  const openCart = useCart((s) => s.openCart);
  const items = useCart((s) => s.items);
  const ukuranKamu = useCart((s) => s.ukuranKamu);
  const { theme, toggleTheme, mounted } = useTheme();

  const [menuTerbuka, setMenuTerbuka] = useState(false);
  const [modalUkuran, setModalUkuran] = useState(false);
  const [menempel, setMenempel] = useState(false);

  const jumlah = items.reduce((n, i) => n + i.jumlah, 0);

  const { scrollYProgress } = useScroll();
  const progres = useSpring(scrollYProgress, { stiffness: 180, damping: 30, restDelta: 0.001 });

  useEffect(() => {
    const onScroll = () => setMenempel(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <header
        className={`sticky top-0 z-40 border-b bg-bg/85 backdrop-blur-md transition-[border-color,box-shadow] ${
          menempel ? 'border-line shadow-[0_1px_0_0_var(--line)]' : 'border-transparent'
        }`}
      >
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-10">
          <motion.div
            className="flex items-center justify-between"
            animate={{ height: menempel ? 60 : 76 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          >
            <a href="#beranda" className="group flex items-center gap-2.5">
              <motion.span
                className="block"
                whileHover={{ rotate: -8 }}
                transition={{ type: 'spring', stiffness: 400, damping: 15 }}
              >
                <img src="/icon.svg" alt="" width={30} height={30} className="block" />
              </motion.span>
              <span className="leading-none">
                <span className="block font-display text-[15px] font-extrabold uppercase tracking-tight text-ink">
                  Kavae
                </span>
                <span className="mono block text-[9px] uppercase tracking-[0.28em] text-ink-3">
                  Footwear · Garut
                </span>
              </span>
            </a>

            <nav className="hidden items-center gap-7 md:flex">
              {TAUTAN.map((t) => (
                <a
                  key={t.href}
                  href={t.href}
                  className="mono group relative py-1 text-[11px] uppercase tracking-[0.14em] text-ink-2 transition-colors hover:text-ink"
                >
                  {t.label}
                  <span className="absolute -bottom-0.5 left-0 h-px w-full origin-left scale-x-0 bg-accent transition-transform duration-300 group-hover:scale-x-100" />
                </a>
              ))}
            </nav>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setModalUkuran(true)}
                className="mono hidden items-center gap-2 border border-line px-3 py-2 text-[11px] uppercase tracking-widest text-ink-2 transition-colors hover:border-accent hover:text-ink sm:flex"
              >
                <Ruler className="h-3.5 w-3.5 text-accent" />
                {ukuranKamu ? `EUR ${ukuranKamu}` : 'Ukur kaki'}
              </button>

              {mounted && (
                <button
                  onClick={toggleTheme}
                  className="p-2.5 text-ink-3 transition-colors hover:text-ink"
                  aria-label={theme === 'light' ? 'Aktifkan mode gelap' : 'Aktifkan mode terang'}
                >
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span
                      key={theme}
                      initial={{ rotate: -90, opacity: 0 }}
                      animate={{ rotate: 0, opacity: 1 }}
                      exit={{ rotate: 90, opacity: 0 }}
                      transition={{ duration: 0.22 }}
                      className="block"
                    >
                      {theme === 'light' ? (
                        <Moon className="h-4 w-4" />
                      ) : (
                        <Sun className="h-4 w-4" />
                      )}
                    </motion.span>
                  </AnimatePresence>
                </button>
              )}

              <button
                onClick={openCart}
                className="relative p-2.5 text-ink-2 transition-colors hover:text-ink"
                aria-label={`Keranjang, ${jumlah} barang`}
              >
                <ShoppingBag className="h-4 w-4" />
                <AnimatePresence>
                  {jumlah > 0 && (
                    <motion.span
                      key={jumlah}
                      initial={{ scale: 0.4, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.4, opacity: 0 }}
                      transition={{ type: 'spring', stiffness: 520, damping: 22 }}
                      className="mono absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center bg-accent px-1 text-[10px] font-semibold text-accent-ink"
                    >
                      {jumlah}
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>

              <button
                onClick={() => setMenuTerbuka((v) => !v)}
                className="p-2.5 text-ink-2 md:hidden"
                aria-label="Buka menu"
                aria-expanded={menuTerbuka}
              >
                {menuTerbuka ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </motion.div>
        </div>

        {/* Bilah kemajuan gulir, meniru isi penggaris */}
        <motion.div
          className="absolute bottom-0 left-0 h-px w-full origin-left bg-accent"
          style={{ scaleX: progres }}
        />

        <AnimatePresence>
          {menuTerbuka && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
              className="overflow-hidden border-t border-line bg-bg md:hidden"
            >
              <div className="flex flex-col px-4 py-2">
                {TAUTAN.map((t, i) => (
                  <motion.a
                    key={t.href}
                    href={t.href}
                    onClick={() => setMenuTerbuka(false)}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.05 + i * 0.05 }}
                    className="mono border-b border-line py-3.5 text-[12px] uppercase tracking-widest text-ink"
                  >
                    {t.label}
                  </motion.a>
                ))}
                <button
                  onClick={() => {
                    setMenuTerbuka(false);
                    setModalUkuran(true);
                  }}
                  className="mono flex items-center gap-2 py-4 text-left text-[12px] uppercase tracking-widest text-accent-text"
                >
                  <Ruler className="h-3.5 w-3.5" />
                  {ukuranKamu ? `Ukuran kamu: EUR ${ukuranKamu}` : 'Ukur kaki dulu'}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <SizeCalculatorModal isOpen={modalUkuran} onClose={() => setModalUkuran(false)} />
    </>
  );
}
