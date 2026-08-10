/**
 * Voucher — tipe, katalog awal, dan mesin validasi.
 * Validasi dipakai bersama oleh endpoint /api/voucher/validate dan panel kelola.
 */

export type TipeVoucher = "persen" | "nominal" | "gratis_ongkir";

export interface Voucher {
  kode: string;
  deskripsi: string;
  tipe: TipeVoucher;
  /** persen: 1–100. nominal: rupiah. gratis_ongkir: diabaikan. */
  nilai: number;
  /** Batas potongan untuk tipe persen (rupiah). 0 / undefined = tanpa batas. */
  maksPotongan?: number;
  minBelanja: number;
  /** Kuota pemakaian total. 0 / undefined = tak terbatas. */
  kuota?: number;
  terpakai: number;
  aktif: boolean;
  /** Tanggal kedaluwarsa ISO (YYYY-MM-DD). Kosong = tanpa batas waktu. */
  berakhir?: string;
}

export const VOUCHER_AWAL: Voucher[] = [
  {
    kode: "KAVAE10",
    deskripsi: "Diskon 10% (maks Rp 30.000)",
    tipe: "persen",
    nilai: 10,
    maksPotongan: 30000,
    minBelanja: 150000,
    kuota: 500,
    terpakai: 128,
    aktif: true,
    berakhir: "2026-12-31",
  },
  {
    kode: "ONGKIRGRATIS",
    deskripsi: "Gratis ongkir minimal belanja Rp 200.000",
    tipe: "gratis_ongkir",
    nilai: 0,
    minBelanja: 200000,
    kuota: 300,
    terpakai: 96,
    aktif: true,
    berakhir: "2026-12-31",
  },
  {
    kode: "POTONG25",
    deskripsi: "Potong langsung Rp 25.000",
    tipe: "nominal",
    nilai: 25000,
    minBelanja: 200000,
    kuota: 0,
    terpakai: 210,
    aktif: true,
  },
  {
    kode: "GARUT50",
    deskripsi: "Potong Rp 50.000 untuk belanja Rp 400.000+",
    tipe: "nominal",
    nilai: 50000,
    minBelanja: 400000,
    kuota: 100,
    terpakai: 12,
    aktif: true,
    berakhir: "2026-12-31",
  },
];

export type SasaranPotongan = "produk" | "ongkir";

export interface HasilVoucher {
  valid: boolean;
  pesan: string;
  kode?: string;
  sasaran?: SasaranPotongan;
  potongan?: number;
}

/**
 * Validasi + hitung potongan. `sekarang` = epoch ms (untuk cek kedaluwarsa);
 * default waktu panggil.
 */
export function validasiVoucher(
  katalog: Voucher[],
  kodeInput: string,
  subtotal: number,
  ongkir: number,
  sekarang: number = Date.now(),
): HasilVoucher {
  const kode = kodeInput.trim().toUpperCase();
  if (!kode) return { valid: false, pesan: "Masukkan kode voucher" };

  const v = katalog.find((x) => x.kode.toUpperCase() === kode);
  if (!v) return { valid: false, pesan: "Kode voucher tidak ditemukan" };
  if (!v.aktif) return { valid: false, pesan: "Voucher sedang tidak aktif" };

  if (v.berakhir) {
    const batas = new Date(v.berakhir + "T23:59:59").getTime();
    if (Number.isFinite(batas) && sekarang > batas) {
      return { valid: false, pesan: "Voucher sudah kedaluwarsa" };
    }
  }

  if (v.kuota && v.kuota > 0 && v.terpakai >= v.kuota) {
    return { valid: false, pesan: "Kuota voucher sudah habis" };
  }

  if (subtotal < v.minBelanja) {
    const kurang = v.minBelanja - subtotal;
    return {
      valid: false,
      pesan: `Kurang Rp ${kurang.toLocaleString("id-ID")} untuk pakai voucher ini`,
    };
  }

  if (v.tipe === "gratis_ongkir") {
    return {
      valid: true,
      pesan: "Gratis ongkir diterapkan",
      kode: v.kode,
      sasaran: "ongkir",
      potongan: ongkir,
    };
  }

  let potongan: number;
  if (v.tipe === "persen") {
    potongan = Math.floor((subtotal * v.nilai) / 100);
    if (v.maksPotongan && v.maksPotongan > 0) potongan = Math.min(potongan, v.maksPotongan);
  } else {
    potongan = Math.min(v.nilai, subtotal);
  }

  return {
    valid: true,
    pesan: `Potongan Rp ${potongan.toLocaleString("id-ID")} diterapkan`,
    kode: v.kode,
    sasaran: "produk",
    potongan,
  };
}
