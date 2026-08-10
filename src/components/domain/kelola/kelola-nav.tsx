'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { LayoutGrid, Package, Ticket, ScrollText, Settings } from 'lucide-react';

const MENU = [
  { href: '/kelola', label: 'Ringkasan', ikon: LayoutGrid },
  { href: '/kelola/produk', label: 'Produk', ikon: Package },
  { href: '/kelola/pesanan', label: 'Pesanan', ikon: ScrollText },
  { href: '/kelola/voucher', label: 'Voucher', ikon: Ticket },
  { href: '/kelola/pengaturan', label: 'Pengaturan', ikon: Settings },
];

export function KelolaNav() {
  const path = usePathname();

  return (
    <nav className="no-scrollbar -mx-4 mb-7 flex gap-1 overflow-x-auto border-b border-line px-4 sm:mx-0 sm:px-0">
      {MENU.map((m) => {
        const aktif = path === m.href;
        const Ikon = m.ikon;
        return (
          <Link
            key={m.href}
            href={m.href}
            className="relative shrink-0 px-3 py-3"
            aria-current={aktif ? 'page' : undefined}
          >
            <span
              className={`mono flex items-center gap-2 text-[11px] uppercase tracking-widest transition-colors ${
                aktif ? 'text-ink' : 'text-ink-3 hover:text-ink'
              }`}
            >
              <Ikon className={`h-3.5 w-3.5 ${aktif ? 'text-accent' : ''}`} />
              {m.label}
            </span>
            {aktif && (
              <motion.span
                layoutId="kelola-nav-aktif"
                className="absolute inset-x-0 -bottom-px h-0.5 bg-accent"
                transition={{ type: 'spring', stiffness: 420, damping: 34 }}
              />
            )}
          </Link>
        );
      })}
    </nav>
  );
}
