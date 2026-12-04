# Kavae Footwear

Toko online sepatu dan sandal kulit asli buatan pengrajin **Sukaregang, Garut**.
Dibangun dengan Next.js 15 (App Router), TypeScript, Tailwind CSS, dan Framer Motion.

> **Status: siap rilis v1.** Baca [`RILIS.md`](./RILIS.md) sebelum tayang —
> ada beberapa hal yang wajib diatur di server terlebih dulu.

---

## Menjalankan di komputer sendiri

```bash
npm install
npm run dev
```

Buka http://localhost:4321

Panel kelola tidak punya kredensial bawaan. Login ditutup sampai
`KAVAE_AUTH_SECRET` (minimal 32 karakter) dan `KAVAE_ADMIN_PASSWORD_HASH` diatur
di `.env.local`. Buat hash dengan:
`echo -n "SANDI-ANDA" | node scripts/hash-password.mjs`.

```bash
cp .env.example .env.local   # lalu isi sesuai kebutuhan
```

**Penting:** jangan menjalankan `npm run build` selagi `npm run dev` hidup.
Keduanya menulis ke folder `.next` yang sama dan bisa membuat CSS gagal dimuat.

---

## Apa yang sudah berjalan

**Untuk pembeli**
- Penggaris ukur kaki di halaman depan — geser, ukuran EUR keluar langsung, lalu
  dipakai menandai stok yang cocok di seluruh katalog
- Katalog dengan saringan kategori (kategori kosong disembunyikan otomatis)
- Keranjang belanja yang tersimpan walau tab ditutup
- Checkout 4 langkah: alamat → pengiriman → voucher & bayar → selesai
- Ongkir dihitung per zona untuk 6 layanan kurir (JNE, J&T, SiCepat, AnterAja)
- Voucher: diskon persen, potong nominal, dan gratis ongkir
- Pesanan dikirim ke WhatsApp toko lengkap dengan rinciannya
- Peta lokasi toko, mode terang/gelap

**Untuk pemilik toko** (`/kelola`, perlu login)
- **Ringkasan** — nilai pesanan, stok menipis, tahap pesanan, nilai persediaan
- **Produk** — tambah/ubah/hapus, unggah foto, ekspor & impor JSON
- **Pesanan** — rincian lengkap, saringan status, ubah tahap, hubungi pembeli
- **Voucher** — buat kode promo yang langsung bisa dipakai di checkout
- **Pengaturan** — info toko, ketentuan penjualan, status tiap sistem

---

## Struktur

```
src/
├── app/                    # Halaman & API (App Router)
│   ├── api/                # ongkir, voucher, order, auth, health
│   ├── kelola/             # Panel admin (dijaga middleware)
│   ├── checkout/           # Alur belanja
│   └── masuk/              # Login admin
├── components/
│   ├── domain/             # homepage, catalog, checkout, kelola, auth
│   ├── shared/             # navbar, footer, keranjang, animasi
│   └── seo/                # Data terstruktur schema.org
├── hooks/                  # Store Zustand (produk, keranjang, pesanan, voucher)
├── lib/                    # toko, katalog, ongkir, voucher, order, auth, storage
└── middleware.ts           # Penjaga /kelola
```

Data toko (nama, alamat, kontak, jam buka) terpusat di [`src/lib/toko.ts`](./src/lib/toko.ts).
Ubah di sana, footer, peta, dan data SEO ikut menyesuaikan.

---

## Dokumen

| Berkas | Isi |
|---|---|
| [`RILIS.md`](./RILIS.md) | Ceklis sebelum tayang + batasan v1 |
| [`AUTH-PRD.md`](./AUTH-PRD.md) | Konsep autentikasi: yang sudah jalan & rencana |
| [`PRD.md`](./PRD.md) | Spesifikasi produk lengkap |
| [`CLAUDE.md`](./CLAUDE.md) | Konvensi kode proyek |

---

## Batasan v1

Katalog, voucher, dan pesanan masih tersimpan di browser (`localStorage`), jadi
perubahan berlaku per perangkat. Pembayaran dikonfirmasi manual lewat WhatsApp.
Keduanya wajar untuk toko yang menerima pesanan lewat WhatsApp — rinciannya dan
langkah berikutnya ada di [`RILIS.md`](./RILIS.md).
