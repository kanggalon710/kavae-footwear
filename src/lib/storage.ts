import type { PersistStorage, StorageValue } from 'zustand/middleware';

/**
 * Penyimpanan localStorage yang tahan data rusak.
 *
 * Bawaan Zustand memanggil JSON.parse langsung, jadi satu entri yang kosong atau
 * separuh tertulis (browser ditutup saat menyimpan, kuota penuh, ekstensi
 * mengubah isinya) membuat seluruh halaman gagal dengan
 * "Unexpected end of JSON input". Di sini entri rusak dianggap tidak ada:
 * dibuang, lalu store kembali ke nilai awalnya.
 *
 * Sengaja tidak memakai createJSONStorage supaya parsing sepenuhnya di bawah
 * kendali kita dan tidak ada jalur yang bisa melempar ke luar.
 */
export function penyimpananAman<T>(): PersistStorage<T> {
  return {
    getItem: (nama) => {
      if (typeof window === 'undefined') return null;
      let isi: string | null = null;
      try {
        isi = localStorage.getItem(nama);
      } catch {
        return null; // penyimpanan diblokir
      }
      if (isi === null) return null;
      try {
        return JSON.parse(isi) as StorageValue<T>;
      } catch {
        // Entri rusak: buang supaya tidak mengganggu kunjungan berikutnya.
        try {
          localStorage.removeItem(nama);
        } catch {
          /* abaikan */
        }
        return null;
      }
    },

    setItem: (nama, nilai) => {
      if (typeof window === 'undefined') return;
      try {
        localStorage.setItem(nama, JSON.stringify(nilai));
      } catch {
        /* kuota penuh atau mode privat; data sesi ini tidak tersimpan */
      }
    },

    removeItem: (nama) => {
      if (typeof window === 'undefined') return;
      try {
        localStorage.removeItem(nama);
      } catch {
        /* abaikan */
      }
    },
  };
}

/**
 * Pindahkan isi kunci lama ke kunci baru sekali jalan.
 * Dipakai saat nama merek berubah (mis. disapatuan-keranjang → kavae-keranjang).
 */
export function pindahkanKunci(lama: string, baru: string): void {
  if (typeof window === 'undefined') return;
  try {
    if (localStorage.getItem(baru) !== null) return;
    const isi = localStorage.getItem(lama);
    if (isi === null) return;
    JSON.parse(isi); // hanya pindahkan kalau isinya masih sehat
    localStorage.setItem(baru, isi);
    localStorage.removeItem(lama);
  } catch {
    try {
      localStorage.removeItem(lama);
    } catch {
      /* abaikan */
    }
  }
}
