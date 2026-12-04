# Panduan Rilis v1 — Kavae Footwear

Ceklis sebelum situs tayang untuk umum, plus apa yang sudah jalan dan apa yang
masih dikerjakan manual. Jujur apa adanya supaya tidak ada kejutan setelah rilis.

---

## 1. Wajib sebelum tayang

### 1a. Kunci panel admin (paling penting)

Panel `/kelola` tidak punya sandi bawaan: login tertutup sampai env berikut diatur di
server (Vercel → Settings → Environment Variables):

```bash
KAVAE_AUTH_SECRET="<acak minimal 32 karakter>"
KAVAE_ADMIN_PASSWORD_HASH="<keluaran: echo -n SANDI | node scripts/hash-password.mjs>"
KAVAE_ADMIN_USER="admin"          # opsional
```

Cara membuat secret acak:

```bash
openssl rand -base64 32
```

**Pengaman otomatis:** selama variabel ini belum diatur, login panel **diblokir
di mode produksi** (HTTP 503) dan halaman Pengaturan menampilkan peringatan
merah. Jadi situs tidak bisa tayang dengan sandi bawaan tanpa disadari.

### 1b. Domain

Ganti `domain` di `src/lib/toko.ts` dari `https://kavae.id` ke domain asli.
Itu satu-satunya tempat yang perlu diubah — metadata, `sitemap.xml`, `robots.txt`,
dan data terstruktur ikut menyesuaikan.

### 1c. Angka yang masih ilustrasi

Cek dan ganti dengan angka sebenarnya:

| Tempat | Isi sekarang |
|---|---|
| `src/components/domain/homepage/artisan-story.tsx` | Rincian "Ke mana uangmu pergi" (Rp 148.000 bahan, komisi 20%, dst.) |
| `src/components/domain/homepage/hero-section.tsx` | 4.900+ pasang terkirim, 12 bengkel mitra |
| `src/components/domain/homepage/customer-reviews.tsx` | 594 ulasan, nilai 4,9, tukar ukuran 3,1% |
| `src/lib/catalog.ts` | Stok, terjual, rating tiap produk |

Ini klaim yang bisa diperiksa pembeli, jadi sebaiknya akurat sebelum tayang.

### 1d. Tarif ongkir

`src/lib/ongkir.ts` memakai tarif patokan per zona, bukan tarif resmi hari ini.
Untuk tarif live, ganti isi `hitungOngkir()` dengan panggilan RajaOngkir
(bentuk keluarannya sudah dibuat mirip respons kurir).

---

## 2. Perintah rilis

```bash
npm --prefix marketplace run build
```

Jangan menjalankan `build` selagi `dev` hidup — keduanya menulis ke folder
`.next` yang sama dan bisa membuat CSS gagal dimuat. Hentikan dev dulu.

Deploy ke Vercel: hubungkan repo, set environment variables di atas, deploy.

---

## 3. Yang sudah berjalan di v1

| Bagian | Status |
|---|---|
| Etalase + penggaris ukur kaki | Berjalan |
| Katalog dengan saringan kategori | Berjalan, kategori kosong disembunyikan otomatis |
| Keranjang belanja | Berjalan, tersimpan di perangkat |
| Checkout 4 langkah (alamat → kirim → voucher → selesai) | Berjalan |
| Hitung ongkir per zona + 6 layanan kurir | Berjalan (`/api/ongkir`) |
| Voucher (persen, nominal, gratis ongkir) | Berjalan (`/api/voucher/validate`) |
| Pesanan + nomor + kirim ke WhatsApp | Berjalan (`/api/order`) |
| Panel admin: Ringkasan, Produk, Pesanan, Voucher, Pengaturan | Berjalan |
| Login admin (cookie httpOnly + middleware) | Berjalan |
| SEO: metadata, sitemap, robots, data terstruktur toko | Berjalan |
| Peta lokasi Garut | Berjalan |
| Mode terang/gelap | Berjalan |
| Halaman error & 404 khusus | Berjalan |

---

## 4. Batasan v1 (disepakati, bukan bug)

1. **Data per perangkat.** Katalog, voucher, dan pesanan tersimpan di
   `localStorage` browser admin. Pengunjung lain belum melihat perubahan
   katalog, dan pesanan hanya terlihat di perangkat tempat pesanan dibuat.
   → Untuk berlaku global: hubungkan Supabase + Drizzle (skema sudah ada di
   `PRD.md` §4). Titik sambungnya sudah disiapkan di setiap endpoint.

2. **Pembayaran manual.** Pembeli menyelesaikan checkout, lalu mengirim rincian
   pesanan lewat WhatsApp; toko membalas dengan instruksi bayar (QRIS/transfer/
   COD). Belum ada Midtrans Snap. → Seam ada di `/api/order`.

3. **Satu akun admin.** Belum ada akun staf atau akun pembeli. Konsep lengkap
   (multi-akun, OTP WhatsApp) ada di `AUTH-PRD.md`.

4. **Stok tidak dikunci.** Stok berkurang saat pesanan dibuat, tapi tidak ada
   penguncian stok antar pembeli — perlu database.

Untuk toko yang menerima pesanan lewat WhatsApp, keempat batasan ini wajar untuk
v1. Yang perlu dijaga: **admin sebaiknya memakai satu perangkat/browser tetap**
untuk mengelola katalog dan memantau pesanan, dan rutin menekan **Ekspor JSON**
di halaman Produk sebagai cadangan.

---

## 5. Setelah rilis — urutan yang disarankan

1. Hubungkan database (Supabase) → katalog, voucher, pesanan jadi global.
2. Pasang Midtrans Snap → pembayaran otomatis.
3. Aktifkan notifikasi WhatsApp otomatis (Fonnte) untuk perubahan status.
4. Akun pembeli + riwayat pesanan (`AUTH-PRD.md` tahap 5).
5. Sentry + PostHog untuk pemantauan error dan funnel checkout.

---

## 6. Alamat penting

| Halaman | Alamat |
|---|---|
| Etalase | `/` |
| Checkout | `/checkout` |
| Login admin | `/masuk` |
| Panel admin | `/kelola` |
| Kesehatan server | `/api/health` |
| Sitemap | `/sitemap.xml` |
