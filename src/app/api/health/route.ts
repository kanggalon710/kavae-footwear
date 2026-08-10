import { NextResponse } from 'next/server';
import { sql } from 'drizzle-orm';
import { db } from '@/lib/db';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * GET /api/health
 *
 * Melaporkan kesehatan aplikasi, bukan database. Di v1 katalog, voucher, dan
 * pesanan belum memakai database, jadi situs tetap sehat walau DATABASE_URL
 * belum diisi. Kalau endpoint ini balas 503 saat database mati, pemantau uptime
 * akan menandai toko "down" padahal pembeli bisa belanja dengan normal.
 *
 * Status database tetap dilaporkan sebagai sub-status supaya bisa dipantau
 * setelah database dihubungkan.
 */
export async function GET() {
  let database: 'terhubung' | 'tidak terhubung' | 'belum diatur' = 'belum diatur';

  if (process.env.DATABASE_URL) {
    try {
      await db.execute(sql`SELECT 1`);
      database = 'terhubung';
    } catch {
      database = 'tidak terhubung';
    }
  }

  return NextResponse.json({
    ok: true,
    service: 'kavae-marketplace',
    versi: 'v1',
    database,
    timestamp: new Date().toISOString(),
  });
}
