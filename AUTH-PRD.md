# PRD — Autentikasi & Pengelolaan Akun (Kavae)

> Status: **Gerbang admin sudah berjalan.** Akun pembeli + OTP WhatsApp masih
> konsep, menunggu database & Better-auth dihubungkan (sesuai stack PRD utama).

Dokumen ini melanjutkan `PRD.md`. Fokusnya: siapa yang bisa masuk, ke mana, dan
bagaimana sesinya dijaga — dari yang sudah jalan sekarang sampai target penuh.

---

## 1. Tujuan

1. Melindungi area pengelolaan toko (`/kelola`, `/kelola/voucher`) supaya hanya
   pemilik yang bisa mengubah katalog, stok, dan voucher.
2. Menyiapkan jalan menuju akun pembeli (lihat pesanan, alamat tersimpan,
   checkout lebih cepat) tanpa mengubah arsitektur besar.
3. Menjaga kredensial dengan aman: **cookie httpOnly bertanda tangan**, bukan
   localStorage.

## 2. Persona & peran

| Peran | Siapa | Akses |
|---|---|---|
| **admin** | Pemilik / pengelola toko Kavae | Panel kelola penuh (produk, voucher, nanti: pesanan, laporan) |
| **staf** *(rencana)* | Karyawan toko | Kelola produk & pesanan, tanpa hapus/atur voucher |
| **pembeli** *(rencana)* | Pelanggan | Lihat pesanan, kelola alamat, checkout tanpa isi ulang |
| **tamu** | Pengunjung belum login | Belanja + checkout sebagai guest (sudah berjalan) |

## 3. Ruang lingkup

### 3a. Sudah berjalan sekarang (tanpa database)

- **Login admin** di `/masuk` (username + kata sandi).
- **Sesi httpOnly** ditandatangani HMAC-SHA256, berlaku 12 jam.
- **Middleware** (`src/middleware.ts`) menjaga `/kelola/**`; tanpa sesi valid,
  dialihkan ke `/masuk?next=…` lalu kembali otomatis setelah login.
- **Logout** dari bilah admin di setiap halaman kelola.
- Kredensial dari environment: `KAVAE_ADMIN_USER`, `KAVAE_ADMIN_PASSWORD_HASH` (scrypt),
  `KAVAE_AUTH_SECRET` (lihat `.env.example`).

Endpoint:
- `POST /api/auth/login` — verifikasi kredensial, set cookie sesi.
- `POST /api/auth/logout` — hapus cookie.

**Batas jujur:** ini gerbang **satu pemilik** (satu username/password bersama),
bukan sistem multi-akun. Tidak ada pendaftaran, reset via email, atau daftar
sesi aktif. Cukup untuk menutup panel dari akses publik; belum untuk banyak staf
atau akun pembeli.

### 3b. Rencana penuh (setelah database + Better-auth)

- Multi-akun dengan peran (admin / staf / pembeli).
- **Pembeli daftar & login** via email+kata sandi atau **nomor HP + OTP
  WhatsApp** (Fonnte, sesuai PRD §10).
- Halaman: `/daftar`, `/verifikasi` (OTP), `/lupa-password`, `/akun`,
  `/akun/alamat`, `/pesanan`, `/pesanan/[id]`.
- Reset kata sandi via email (Resend) / WA.
- Rate limiting percobaan login & OTP (kolom `attempt_count` sudah ada di skema).

## 4. Arsitektur sesi

```
Login  ──POST /api/auth/login──▶  cek kredensial
                                  │ cocok
                                  ▼
                    Set-Cookie: kavae_sesi = <payload>.<hmac>  (httpOnly, 12 jam)
                                  │
Kunjungi /kelola ──▶ middleware (Edge) ──verifikasi tanda tangan + exp──▶ izinkan / alihkan
```

- Token = `base64url(JSON{role,exp})` + `.` + `base64url(HMAC-SHA256(payload, SECRET))`.
- Ditandatangani & diverifikasi dengan **Web Crypto**, jadi jalan di Edge
  (middleware) maupun Node (route handler). Tidak ada state server yang perlu
  disimpan (stateless session) — cocok untuk serverless.
- Klien tidak pernah menyimpan token di JS: cookie `httpOnly` (kebal `document.cookie`).

Saat pindah ke Better-auth: `verifikasiSesi()` diganti pembacaan sesi Better-auth,
dan `/api/auth/login` diganti handler Better-auth. Middleware + pembungkus
`/kelola` tetap.

## 5. Model data (target — sudah ada di PRD.md §4)

Tabel yang dipakai nanti: `users` (role: buyer/seller/admin), `sessions`,
`otp_verifications`. Tidak perlu tabel baru; tinggal diaktifkan saat DB siap.

## 6. Matriks izin (target)

| Aksi | admin | staf | pembeli | tamu |
|---|:--:|:--:|:--:|:--:|
| Belanja & checkout | ✓ | ✓ | ✓ | ✓ |
| Lihat pesanan sendiri | ✓ | ✓ | ✓ | — |
| Kelola produk & stok | ✓ | ✓ | — | — |
| Kelola voucher | ✓ | — | — | — |
| Kelola pesanan toko | ✓ | ✓ | — | — |
| Atur akun & peran | ✓ | — | — | — |

## 7. Alur utama

**Login admin (sekarang):**
`/kelola` → belum ada sesi → `/masuk?next=/kelola` → isi kredensial →
cookie di-set → kembali ke `/kelola`.

**Daftar pembeli (rencana):**
`/daftar` → isi nomor HP → OTP dikirim via WhatsApp → `/verifikasi` → sesi dibuat
→ `/akun`.

## 8. Keamanan

- Cookie `httpOnly` + `sameSite=lax` + `secure` di produksi.
- Kata sandi disimpan sebagai hash scrypt dan dibanding dengan `timingSafeEqual`; login dibatasi 5 gagal per 15 menit per IP (dan global).
- `next` divalidasi harus diawali `/kelola` (cegah open-redirect).
- Sesi kedaluwarsa 12 jam (bisa disetel).
- **Wajib produksi:** ganti `KAVAE_AUTH_SECRET` (acak ≥32 char) dan
  `KAVAE_ADMIN_PASSWORD_HASH`. Tidak ada nilai bawaan; login tertutup bila belum diatur.
- Rencana: kata sandi di DB, rate-limit OTP, rotasi sesi, daftar & pencabutan sesi aktif.

## 9. Peta jalan implementasi

1. ✅ Gerbang admin: middleware + cookie sesi + `/masuk` + logout.
2. ⬜ Hubungkan Supabase + Drizzle (aktifkan `users`, `sessions`, `otp_verifications`).
3. ⬜ Pasang Better-auth (email+password, phone OTP via Fonnte).
4. ⬜ Peran granular (admin/staf) + pembungkus izin per aksi kelola.
5. ⬜ Akun pembeli: `/daftar`, `/verifikasi`, `/akun`, `/pesanan` (pindahkan order
   dari localStorage ke DB milik akun).
6. ⬜ Reset kata sandi (Resend/WA) + rate limiting + audit login.

## 10. Kriteria terima (bagian yang sudah jalan)

- **AC-AUTH-ADMIN-1:** Membuka `/kelola` tanpa login mengalihkan ke `/masuk`. ✓
- **AC-AUTH-ADMIN-2:** Kredensial benar membuat sesi dan membuka panel. ✓
- **AC-AUTH-ADMIN-3:** Kredensial salah ditolak dengan pesan, tanpa membocorkan
  field mana yang salah. ✓
- **AC-AUTH-ADMIN-4:** Logout menghapus sesi; `/kelola` kembali terkunci. ✓
- **AC-AUTH-ADMIN-5:** Cookie sesi `httpOnly` (tidak terbaca `document.cookie`). ✓
