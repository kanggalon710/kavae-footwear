/**
 * Mesin ongkir "patokan" — hitung biaya kirim dari Garut ke kota tujuan
 * berdasarkan zona dan berat. Tarif nyata bisa berubah; ini dipakai supaya
 * checkout berjalan tanpa API berbayar.
 *
 * TITIK GANTI KE API RESMI: ganti isi hitungOngkir() dengan panggilan
 * RajaOngkir (origin = kota Garut, destination = kotaId, weight = gram).
 * Bentuk keluaran (OpsiKurir[]) sengaja dibuat mirip respons kurir.
 */

import { cariKota, type Zona } from "./wilayah";

export const ASAL_KOTA = "Garut, Jawa Barat";

export interface OpsiKurir {
  kurir: string;
  kode: string;
  layanan: string;
  biaya: number;
  etaMin: number;
  etaMaks: number;
}

interface Layanan {
  kurir: string;
  kode: string;
  layanan: string;
  /** Tarif per kg untuk zona 1..6 (indeks 0..5). */
  perKg: [number, number, number, number, number, number];
  etaMin: [number, number, number, number, number, number];
  etaMaks: [number, number, number, number, number, number];
}

const LAYANAN: Layanan[] = [
  {
    kurir: "JNE",
    kode: "jne-reg",
    layanan: "REG",
    perKg: [9000, 12000, 16000, 26000, 35000, 52000],
    etaMin: [1, 2, 2, 3, 4, 5],
    etaMaks: [2, 3, 4, 5, 7, 9],
  },
  {
    kurir: "JNE",
    kode: "jne-yes",
    layanan: "YES (kilat)",
    perKg: [16000, 20000, 27000, 40000, 55000, 78000],
    etaMin: [1, 1, 1, 2, 2, 3],
    etaMaks: [1, 2, 2, 3, 4, 5],
  },
  {
    kurir: "J&T",
    kode: "jnt-ez",
    layanan: "EZ",
    perKg: [8000, 11000, 15000, 25000, 34000, 50000],
    etaMin: [1, 2, 2, 3, 4, 5],
    etaMaks: [2, 3, 4, 6, 7, 10],
  },
  {
    kurir: "SiCepat",
    kode: "sicepat-reg",
    layanan: "REG",
    perKg: [8000, 11000, 15000, 24000, 33000, 49000],
    etaMin: [1, 2, 2, 3, 4, 5],
    etaMaks: [2, 3, 4, 5, 7, 9],
  },
  {
    kurir: "SiCepat",
    kode: "sicepat-best",
    layanan: "BEST (kilat)",
    perKg: [15000, 19000, 26000, 39000, 53000, 75000],
    etaMin: [1, 1, 1, 2, 2, 3],
    etaMaks: [1, 2, 2, 3, 4, 5],
  },
  {
    kurir: "AnterAja",
    kode: "anteraja-reg",
    layanan: "Reguler",
    perKg: [8500, 11500, 15500, 25000, 34000, 50000],
    etaMin: [1, 2, 2, 3, 4, 6],
    etaMaks: [2, 3, 4, 6, 8, 10],
  },
];

/** Berat tertagih: dibulatkan ke atas per kg, minimal 1 kg. */
export function beratTertagihKg(gram: number): number {
  return Math.max(1, Math.ceil(gram / 1000));
}

export function hitungOngkir(kotaId: string, gram: number): OpsiKurir[] {
  const tujuan = cariKota(kotaId);
  if (!tujuan) return [];

  const zonaIdx = ((tujuan.kota.zona as Zona) - 1) as 0 | 1 | 2 | 3 | 4 | 5;
  const kg = beratTertagihKg(gram);

  return LAYANAN.map((l) => ({
    kurir: l.kurir,
    kode: l.kode,
    layanan: l.layanan,
    biaya: l.perKg[zonaIdx] * kg,
    etaMin: l.etaMin[zonaIdx],
    etaMaks: l.etaMaks[zonaIdx],
  })).sort((a, b) => a.biaya - b.biaya);
}

export function labelEta(o: Pick<OpsiKurir, "etaMin" | "etaMaks">): string {
  return o.etaMin === o.etaMaks ? `${o.etaMin} hari` : `${o.etaMin}–${o.etaMaks} hari`;
}
