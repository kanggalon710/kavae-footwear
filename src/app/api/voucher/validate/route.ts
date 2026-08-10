import { NextResponse } from "next/server";
import { validasiVoucher, VOUCHER_AWAL, type Voucher } from "@/lib/voucher";

/**
 * POST /api/voucher/validate
 * body: { kode, subtotal, ongkir, katalog?: Voucher[] }
 * -> HasilVoucher { valid, pesan, kode?, sasaran?, potongan? }
 *
 * `katalog` dikirim klien agar voucher buatan panel Kelola ikut tervalidasi.
 * SEAM: saat ada database, abaikan katalog klien dan query voucher dari DB.
 */
export async function POST(req: Request) {
  let body: { kode?: string; subtotal?: number; ongkir?: number; katalog?: Voucher[] };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ valid: false, pesan: "Body bukan JSON valid" }, { status: 400 });
  }

  const kode = String(body.kode ?? "");
  const subtotal = Number(body.subtotal ?? 0);
  const ongkir = Number(body.ongkir ?? 0);
  const katalog = Array.isArray(body.katalog) && body.katalog.length ? body.katalog : VOUCHER_AWAL;

  if (!Number.isFinite(subtotal) || subtotal < 0) {
    return NextResponse.json({ valid: false, pesan: "Subtotal tidak valid" }, { status: 400 });
  }

  const hasil = validasiVoucher(katalog, kode, subtotal, Number.isFinite(ongkir) ? ongkir : 0);
  return NextResponse.json(hasil);
}
