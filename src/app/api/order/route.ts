import { NextResponse } from "next/server";
import { linkWaOrder, type AlamatKirim, type ItemOrder, type KurirTerpilih, type MetodeBayar, type Order } from "@/lib/order";

/**
 * POST /api/order
 * body: order tanpa nomor/tanggal/status
 * -> { order: Order, waLink: string }
 *
 * SEAM: di sini nanti simpan ke database + buat transaksi Midtrans Snap.
 * Sekarang: buat nomor pesanan + tautan WhatsApp berisi rincian pesanan.
 */
export async function POST(req: Request) {
  let body: {
    alamat?: AlamatKirim;
    items?: ItemOrder[];
    kurir?: KurirTerpilih;
    kodeVoucher?: string;
    metodeBayar?: MetodeBayar;
    subtotal?: number;
    ongkir?: number;
    diskon?: number;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Body bukan JSON valid" }, { status: 400 });
  }

  const { alamat, items, kurir, metodeBayar } = body;

  if (!items || items.length === 0) {
    return NextResponse.json({ error: "Keranjang kosong" }, { status: 400 });
  }
  if (!alamat || !alamat.nama || !alamat.telepon || !alamat.alamatLengkap || !alamat.kota) {
    return NextResponse.json({ error: "Alamat belum lengkap" }, { status: 400 });
  }
  if (!kurir || !kurir.kurir) {
    return NextResponse.json({ error: "Kurir belum dipilih" }, { status: 400 });
  }

  // Hitung ulang di server supaya total tidak bisa dipalsukan dari klien.
  const subtotal = items.reduce((n, it) => n + it.harga * it.jumlah, 0);
  const ongkir = Math.max(0, Number(body.ongkir ?? kurir.biaya) || 0);
  const diskon = Math.max(0, Number(body.diskon ?? 0) || 0);
  const total = Math.max(0, subtotal + ongkir - diskon);

  const now = new Date();
  const ymd = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(
    now.getDate(),
  ).padStart(2, "0")}`;
  const acak = crypto.randomUUID().replace(/-/g, "").slice(0, 4).toUpperCase();
  const nomor = `ORD-${ymd}-${acak}`;

  const order: Order = {
    nomor,
    tanggal: now.toISOString(),
    alamat,
    items,
    kurir,
    kodeVoucher: body.kodeVoucher || undefined,
    metodeBayar: (metodeBayar ?? "qris") as MetodeBayar,
    subtotal,
    ongkir,
    diskon,
    total,
    status: "menunggu_pembayaran",
  };

  return NextResponse.json({ order, waLink: linkWaOrder(order) });
}
