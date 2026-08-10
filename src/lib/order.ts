/**
 * Tipe order + perakit pesan WhatsApp.
 * Order dibuat lewat /api/order (nomor + link WA), lalu disimpan di perangkat
 * (src/hooks/use-orders.ts). Untuk toko yang menerima pesanan lewat WhatsApp,
 * ini sudah "berjalan"; seam ke database + Midtrans ada di route order.
 */

import { TOKO, waLink } from "./toko";
import { formatRupiah } from "./catalog";

export interface AlamatKirim {
  nama: string;
  telepon: string;
  provinsi: string;
  kotaId: string;
  kota: string;
  kecamatan: string;
  kelurahan: string;
  alamatLengkap: string;
  kodePos: string;
  catatan?: string;
}

export interface ItemOrder {
  id: string;
  nama: string;
  ukuran: number;
  jumlah: number;
  harga: number;
}

export interface KurirTerpilih {
  kurir: string;
  layanan: string;
  biaya: number;
  eta: string;
}

export type MetodeBayar = "qris" | "transfer" | "cod";

export const LABEL_BAYAR: Record<MetodeBayar, string> = {
  qris: "QRIS / e-wallet",
  transfer: "Transfer bank (VA)",
  cod: "COD (bayar di tempat)",
};

/** Tahap pesanan, dari masuk sampai selesai. */
export type StatusOrder =
  | "menunggu_pembayaran"
  | "diproses"
  | "dikirim"
  | "selesai"
  | "batal";

export const LABEL_STATUS: Record<StatusOrder, string> = {
  menunggu_pembayaran: "Menunggu pembayaran",
  diproses: "Diproses",
  dikirim: "Dikirim",
  selesai: "Selesai",
  batal: "Batal",
};

/** Urutan tahap untuk tombol "tandai tahap berikutnya" di panel admin. */
export const URUTAN_STATUS: StatusOrder[] = [
  "menunggu_pembayaran",
  "diproses",
  "dikirim",
  "selesai",
];

export interface Order {
  nomor: string;
  tanggal: string;
  alamat: AlamatKirim;
  items: ItemOrder[];
  kurir: KurirTerpilih;
  kodeVoucher?: string;
  metodeBayar: MetodeBayar;
  subtotal: number;
  ongkir: number;
  diskon: number;
  total: number;
  status: StatusOrder;
}

/** Susun pesan WhatsApp berisi rincian pesanan untuk dikirim ke toko. */
export function pesanWaOrder(order: Order): string {
  const baris: string[] = [];
  baris.push(`Halo ${TOKO.nama}, saya mau pesan:`);
  baris.push(`No. Pesanan: ${order.nomor}`);
  baris.push("");
  for (const it of order.items) {
    baris.push(`• ${it.nama} — EUR ${it.ukuran} × ${it.jumlah} = ${formatRupiah(it.harga * it.jumlah)}`);
  }
  baris.push("");
  baris.push(`Subtotal: ${formatRupiah(order.subtotal)}`);
  baris.push(`Ongkir (${order.kurir.kurir} ${order.kurir.layanan}): ${formatRupiah(order.ongkir)}`);
  if (order.diskon > 0) {
    baris.push(`Diskon${order.kodeVoucher ? ` (${order.kodeVoucher})` : ""}: -${formatRupiah(order.diskon)}`);
  }
  baris.push(`TOTAL: ${formatRupiah(order.total)}`);
  baris.push(`Bayar: ${LABEL_BAYAR[order.metodeBayar]}`);
  baris.push("");
  baris.push("Alamat kirim:");
  baris.push(order.alamat.nama + " (" + order.alamat.telepon + ")");
  baris.push(order.alamat.alamatLengkap);
  baris.push(
    `${order.alamat.kelurahan}, ${order.alamat.kecamatan}, ${order.alamat.kota}, ${order.alamat.provinsi} ${order.alamat.kodePos}`,
  );
  if (order.alamat.catatan) baris.push(`Catatan: ${order.alamat.catatan}`);
  return baris.join("\n");
}

export function linkWaOrder(order: Order): string {
  return waLink(pesanWaOrder(order));
}
