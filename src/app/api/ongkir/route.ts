import { NextResponse } from "next/server";
import { hitungOngkir, beratTertagihKg, ASAL_KOTA } from "@/lib/ongkir";
import { cariKota } from "@/lib/wilayah";

/**
 * POST /api/ongkir
 * body: { kotaId: string, gram: number }
 * -> { asal, tujuan, beratKg, opsi: OpsiKurir[] }
 *
 * SEAM: ganti hitungOngkir() dengan panggilan RajaOngkir untuk tarif live.
 */
export async function POST(req: Request) {
  let body: { kotaId?: string; gram?: number };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Body bukan JSON valid" }, { status: 400 });
  }

  const kotaId = String(body.kotaId ?? "");
  const gram = Number(body.gram ?? 0);

  const tujuan = cariKota(kotaId);
  if (!tujuan) {
    return NextResponse.json({ error: "Kota tujuan tidak dikenal" }, { status: 400 });
  }
  if (!Number.isFinite(gram) || gram <= 0) {
    return NextResponse.json({ error: "Berat tidak valid" }, { status: 400 });
  }

  const opsi = hitungOngkir(kotaId, gram);

  return NextResponse.json({
    asal: ASAL_KOTA,
    tujuan: `${tujuan.kota.nama}, ${tujuan.provinsi}`,
    beratKg: beratTertagihKg(gram),
    opsi,
  });
}
