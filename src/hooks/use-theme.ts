'use client';

import { useCallback, useEffect, useState } from 'react';

export type ThemeMode = 'light' | 'dark';

function terapkan(mode: ThemeMode) {
  const root = document.documentElement;
  root.classList.remove('light', 'dark');
  root.classList.add(mode);
  try {
    localStorage.setItem('theme', mode);
  } catch {
    /* penyimpanan diblokir, tema tetap berlaku untuk sesi ini */
  }
}

/**
 * Kelas tema sudah dipasang oleh skrip inline di layout sebelum paint pertama,
 * jadi hook ini cukup membaca ulang kelas tersebut agar ikon tombol cocok.
 */
export function useTheme() {
  const [theme, setThemeState] = useState<ThemeMode>('light');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setThemeState(document.documentElement.classList.contains('dark') ? 'dark' : 'light');
    setMounted(true);
  }, []);

  const setTheme = useCallback((mode: ThemeMode) => {
    terapkan(mode);
    setThemeState(mode);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((sekarang) => {
      const berikutnya: ThemeMode = sekarang === 'light' ? 'dark' : 'light';
      terapkan(berikutnya);
      return berikutnya;
    });
  }, []);

  return { theme, setTheme, toggleTheme, mounted };
}
