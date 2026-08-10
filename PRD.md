# marketplace

> Platform D2C brand lokal sendal dan sepatu Indonesia, dari tangan pengrajin ke kaki konsumen.
>
> Marketplace ini dirancang untuk pemilik brand lokal sendal dan sepatu yang ingin menjual produk mereka secara online tanpa bergantung pada platform pihak ketiga. Sebagai platform D2C (Direct-to-Consumer), penjual adalah pemilik platform itu sendiri, sehingga seluruh margin tetap di tangan brand. Pembeli mendapat pengalaman belanja yang familiar (mirip Shopee/Tokopedia) namun dengan fokus pada kualitas produk lokal, dengan dukungan pembayaran lokal (QRIS, GoPay, VA, COD), kalkulasi ongkir realtime, dan notifikasi WhatsApp.
>
> Sukses diukur dari: checkout conversion rate lebih dari 3%, bounce rate homepage kurang dari 60%, waktu muat halaman produk kurang dari 3 detik di Android mid-range koneksi 4G, dan setidaknya 80% order mendapat update status otomatis via WhatsApp dalam 5 menit setelah perubahan status.

---

## 1. Project Identity

**Nama Proyek:** marketplace (codename: `fashion-lokal`)

**Tagline:** Platform D2C brand lokal sendal dan sepatu Indonesia, dari tangan pengrajin ke kaki konsumen.

**Visi:**
Memberdayakan pemilik brand lokal sendal dan sepatu di Indonesia untuk memiliki toko online sendiri yang profesional tanpa biaya komisi marketplace, dengan pengalaman belanja mobile-first yang dioptimalkan untuk pembeli Indonesia pengguna Android mid-range.

**Target Persona Utama (Penjual / Admin Platform):**
Pemilik brand lokal sendal dan sepatu, berusia 25-40 tahun, berbasis di kota tier 1-2 Indonesia (Jakarta, Bandung, Surabaya). Melek teknologi level menengah, menggunakan Android atau laptop untuk mengelola toko. Ingin kontrol penuh atas branding dan margin tanpa bayar komisi ke Shopee/Tokopedia. Butuh dashboard yang mudah untuk memantau order, stok, dan penjualan harian.

**Target Persona Sekunder (Pembeli / User):**
Konsumen end-user, berusia 18-35 tahun, mobile-first, familiar dengan UX Shopee/Tokopedia, price-conscious, mengandalkan WhatsApp untuk komunikasi dan notifikasi. Menggunakan Android mid-range dengan koneksi 4G yang kadang tidak stabil.

---

## 2. Tech Stack Decision

| Layer | Pilihan | Versi | Alasan |
|---|---|---|---|
| Frontend Framework | Next.js | 15.x | App Router + React Server Components mengurangi JavaScript bundle untuk Android mid-range. Parallel routes cocok untuk split layout dashboard admin vs storefront pembeli. |
| UI Library | Tailwind CSS + shadcn/ui | Tailwind 3.4.x, shadcn/ui 2.x | shadcn/ui memberikan komponen accessible tanpa vendor lock-in, mudah dikustomisasi untuk estetika brand lokal. Komponen unstyled berbasis Radix UI. |
| Animasi | Framer Motion | 11.x | Integrasi native React lebih stabil dibanding GSAP untuk hero carousel dan scroll animations di Next.js App Router tanpa layout shift. |
| State Management | Zustand + TanStack Query | Zustand 4.x, TanStack Query 5.x | Zustand untuk cart state lokal dengan persist ke localStorage (offline-tolerant). TanStack Query untuk server state produk/order dengan caching otomatis. |
| Backend | Next.js API Routes + tRPC | tRPC 11.x | End-to-end type safety antara server dan client tanpa code generation tambahan. Cocok untuk tim kecil atau solo developer. |
| Database | PostgreSQL via Supabase | PostgreSQL 16.x | Free tier dengan built-in connection pooling (PgBouncer) penting untuk Next.js serverless functions. Region Singapore untuk latensi rendah ke Indonesia. |
| ORM | Drizzle ORM | 0.36.x | Type-safe schema untuk relasi kompleks produk-varian-stok-order. Migration workflow lebih predictable untuk schema yang sering berubah. |
| Auth | Better-auth | 1.x | Mendukung email + nomor HP OTP via WhatsApp, tanpa pricing tier. Session management cocok untuk dual persona admin dan pembeli. |
| Payment | Midtrans Snap | v3 SDK, midtrans-client 1.x | Wajib untuk pasar Indonesia: QRIS, GoPay, OVO, DANA, VA semua bank lokal, dan COD. Snap popup tidak redirect user keluar storefront. |
| File Storage | Cloudflare R2 | AWS SDK v3 compatible | Free egress menghilangkan biaya bandwidth untuk marketplace dengan ratusan SKU foto produk. |
| Realtime | Supabase Realtime | supabase-js 2.x | Order status tracking realtime sudah bundled tanpa biaya tambahan. |
| Notifikasi | Resend + Fonnte WhatsApp | Resend 4.x, Fonnte API v2 | Resend free tier 3000 email/bulan untuk konfirmasi order. Fonnte untuk WhatsApp OTP dan notifikasi status pesanan, lebih murah dari Twilio untuk volume Indonesia. |
| Shipping | RajaOngkir API | Pro tier, rajaongkir 1.x | Kalkulasi ongkir realtime JNE/JNT/SiCepat/Anteraja wajib untuk checkout. Pro tier untuk tracking resi. |
| Queue / Background Jobs | BullMQ + Redis | BullMQ 5.x, Redis 7.x | Background job untuk kirim notifikasi order, update tracking RajaOngkir periodik, dan resize foto produk. Dijalankan di Railway worker terpisah. |
| Hosting | Vercel + Railway | Vercel Pro, Railway Starter | Vercel optimal untuk Next.js 15 dengan Edge Network Asia Pacific. Railway untuk BullMQ worker. |
| PWA | next-pwa + Workbox | 5.x, Workbox 7.x | Service worker untuk cache katalog produk dan aset statis, penting untuk koneksi intermiten Android Indonesia. |
| Monitoring | Sentry + PostHog | Sentry 8.x, PostHog JS 1.x | Sentry untuk error tracking. PostHog untuk funnel analytics checkout, session recording, dan feature flags. |

---

## 3. Folder Structure

```
fashion-lokal/
├── CLAUDE.md                           # AI executor entry point, baca ini PERTAMA
├── .env.local                          # Secret keys (jangan commit)
├── .env.example                        # Template env untuk onboarding developer baru
├── next.config.ts                      # Next.js config + PWA setup via next-pwa
├── drizzle.config.ts                   # Drizzle Kit config pointing ke DATABASE_URL
├── tailwind.config.ts                  # Tailwind theme + brand tokens warna
├── components.json                     # shadcn/ui registry config
├── package.json
├── tsconfig.json                       # strict: true, paths alias @/* ke src/*
│
├── public/
│   ├── manifest.json                   # PWA manifest (name, icons, theme_color)
│   ├── sw.js                           # Service worker (generated by next-pwa)
│   ├── icons/                          # PWA icons 192x192 dan 512x512
│   └── images/
│       └── placeholder-product.webp   # Fallback image produk jika R2 gagal
│
├── src/
│   ├── app/                            # Next.js 15 App Router root
│   │   ├── layout.tsx                  # Root layout: fonts, providers, PostHog/Sentry init
│   │   ├── page.tsx                    # Homepage: hero carousel + featured products (public)
│   │   ├── globals.css                 # Tailwind base + CSS variables tema
│   │   │
│   │   ├── (storefront)/              # Route group untuk pembeli (sebagian besar public)
│   │   │   ├── layout.tsx             # Storefront layout: Navbar + Footer + CartDrawer
│   │   │   ├── katalog/
│   │   │   │   ├── page.tsx           # Grid katalog produk dengan filter & sort
│   │   │   │   └── [slug]/
│   │   │   │       └── page.tsx       # Detail produk: foto carousel, varian, add to cart
│   │   │   ├── cart/
│   │   │   │   └── page.tsx           # Halaman keranjang belanja
│   │   │   ├── checkout/
│   │   │   │   ├── page.tsx           # Checkout step 1: alamat pengiriman
│   │   │   │   ├── pengiriman/
│   │   │   │   │   └── page.tsx       # Checkout step 2: pilih kurir + ongkir RajaOngkir
│   │   │   │   └── pembayaran/
│   │   │   │       └── page.tsx       # Checkout step 3: Midtrans Snap trigger
│   │   │   ├── pesanan/
│   │   │   │   ├── page.tsx           # Daftar pesanan pembeli (auth required)
│   │   │   │   └── [orderId]/
│   │   │   │       └── page.tsx       # Detail + tracking status pesanan realtime
│   │   │   └── akun/
│   │   │       ├── page.tsx           # Profil pembeli
│   │   │       └── alamat/
│   │   │           └── page.tsx       # Manajemen alamat pengiriman
│   │   │
│   │   ├── (auth)/                    # Route group auth pages (no navbar)
│   │   │   ├── layout.tsx             # Auth layout: centered card
│   │   │   ├── masuk/
│   │   │   │   └── page.tsx           # Login: email atau nomor HP
│   │   │   ├── daftar/
│   │   │   │   └── page.tsx           # Register: pilih sebagai pembeli
│   │   │   ├── verifikasi/
│   │   │   │   └── page.tsx           # Input OTP WhatsApp
│   │   │   └── lupa-password/
│   │   │       └── page.tsx           # Reset password via email/WA
│   │   │
│   │   ├── (dashboard)/               # Route group dashboard admin/penjual (auth required, role=seller/admin)
│   │   │   ├── layout.tsx             # Dashboard layout: sidebar + header
│   │   │   ├── dashboard/
│   │   │   │   └── page.tsx           # Overview: revenue hari ini, order baru, grafik 7 hari
│   │   │   ├── produk/
│   │   │   │   ├── page.tsx           # List produk + search + toggle aktif/nonaktif
│   │   │   │   ├── tambah/
│   │   │   │   │   └── page.tsx       # Form tambah produk: foto, varian, stok
│   │   │   │   └── [productId]/
│   │   │   │       └── edit/
│   │   │   │           └── page.tsx   # Edit produk + kelola varian ukuran/warna
│   │   │   ├── pesanan/
│   │   │   │   ├── page.tsx           # Order management: filter status, tabel
│   │   │   │   └── [orderId]/
│   │   │   │       └── page.tsx       # Detail order: info pembeli, update status, input resi
│   │   │   ├── inventaris/
│   │   │   │   └── page.tsx           # Stok per SKU/varian dengan alert stok < 5
│   │   │   └── pengaturan/
│   │   │       └── page.tsx           # Profil toko, info pengiriman, payment settings
│   │   │
│   │   └── api/
│   │       ├── trpc/
│   │       │   └── [trpc]/
│   │       │       └── route.ts       # tRPC HTTP handler (GET + POST)
│   │       ├── auth/
│   │       │   └── [...all]/
│   │       │       └── route.ts       # Better-auth catch-all handler
│   │       ├── webhooks/
│   │       │   ├── midtrans/
│   │       │   │   └── route.ts       # Midtrans payment notification webhook
│   │       │   └── rajaongkir/
│   │       │       └── route.ts       # Tracking status update webhook (jika tersedia)
│   │       ├── upload/
│   │       │   └── route.ts           # Presigned URL generator untuk R2 direct upload
│   │       └── health/
│   │           └── route.ts           # Health check: GET /api/health -> {ok: true}
│   │
│   ├── lib/
│   │   ├── db/
│   │   │   ├── index.ts               # Drizzle client singleton + Supabase connection pool
│   │   │   ├── schema.ts              # MASTER SCHEMA: semua tabel Drizzle didefinisikan di sini
│   │   │   └── migrations/            # Auto-generated oleh drizzle-kit generate
│   │   │
│   │   ├── auth.ts                    # Better-auth instance: email, phone OTP via Fonnte
│   │   ├── env.ts                     # Type-safe env validation dengan Zod (server + client split)
│   │   ├── midtrans.ts                # Midtrans client + createSnapToken() helper
│   │   ├── r2.ts                      # Cloudflare R2 S3 client + upload/delete helpers
│   │   ├── rajaongkir.ts              # RajaOngkir wrapper: getOngkir(), trackResi()
│   │   ├── fonnte.ts                  # Fonnte WhatsApp: sendOTP(), sendOrderNotif()
│   │   ├── resend.ts                  # Resend email: sendOrderConfirmation(), sendInvoice()
│   │   ├── redis.ts                   # Redis client untuk BullMQ queue
│   │   └── utils.ts                   # cn(), formatRupiah(), formatTanggal(), slugify()
│   │
│   ├── server/
│   │   ├── trpc.ts                    # tRPC init: context, publicProcedure, protectedProcedure, sellerProcedure
│   │   └── routers/
│   │       ├── _app.ts                # Root router: merge semua sub-routers
│   │       ├── auth.router.ts         # sendOtp, verifyOtp, logout, resetPassword
│   │       ├── product.router.ts      # getProducts, getProductBySlug, createProduct, updateProduct, deleteProduct
│   │       ├── variant.router.ts      # getVariants, updateStock, bulkUpdateStock
│   │       ├── cart.router.ts         # getCart, addItem, updateQuantity, removeItem, syncCart
│   │       ├── checkout.router.ts     # calculateShipping, createOrder, createSnapToken
│   │       ├── order.router.ts        # getOrders, getOrderById, updateOrderStatus, addTrackingNumber
│   │       ├── dashboard.router.ts    # getSalesStats, getDailySalesChart, getLowStockAlerts
│   │       ├── address.router.ts      # getAddresses, createAddress, updateAddress, deleteAddress, setDefault
│   │       ├── upload.router.ts       # getPresignedUrl untuk direct upload ke R2
│   │       ├── banner.router.ts       # getBanners, createBanner, updateBanner, deleteBanner
│   │       └── review.router.ts       # getReviews, createReview, replyReview
│   │
│   ├── workers/                       # BullMQ worker (dijalankan di Railway sebagai process terpisah)
│   │   ├── index.ts                   # Worker bootstrap: daftarkan semua queue processors
│   │   ├── notification.worker.ts     # Process job: kirim WA + email notifikasi order
│   │   ├── tracking.worker.ts         # Cron: poll RajaOngkir setiap 2 jam, update status
│   │   └── image.worker.ts            # Resize + optimize foto produk setelah upload ke R2
│   │
│   ├── components/
│   │   ├── ui/                        # shadcn/ui base components (jangan edit manual)
│   │   │   ├── button.tsx
│   │   │   ├── card.tsx
│   │   │   ├── dialog.tsx
│   │   │   ├── input.tsx
│   │   │   ├── badge.tsx
│   │   │   ├── slider.tsx             # Untuk price range filter
│   │   │   ├── carousel.tsx           # Radix-based untuk product photo carousel
│   │   │   ├── select.tsx
│   │   │   ├── toast.tsx
│   │   │   ├── skeleton.tsx           # Loading skeleton untuk product grid
│   │   │   ├── table.tsx
│   │   │   ├── sheet.tsx              # Slide-in drawer untuk cart dan filter mobile
│   │   │   └── progress.tsx           # Checkout progress bar
│   │   │
│   │   ├── shared/                    # Reusable lintas domain
│   │   │   ├── navbar.tsx             # Navbar storefront: logo, search, cart icon, user menu
│   │   │   ├── footer.tsx             # Footer: link, sosmed, logo payment gateway
│   │   │   ├── dashboard-sidebar.tsx  # Sidebar penjual dengan active state
│   │   │   ├── whatsapp-button.tsx    # Floating WA button: wa.me deeplink
│   │   │   ├── rupiah-input.tsx       # Input currency dengan format Rupiah otomatis
│   │   │   ├── image-upload.tsx       # Drag-drop upload + preview + R2 presigned URL
│   │   │   ├── order-status-badge.tsx # Badge warna per status order pipeline
│   │   │   └── pagination.tsx         # Pagination component untuk katalog
│   │   │
│   │   └── domain/                    # Feature-specific components
│   │       ├── homepage/
│   │       │   ├── hero-section.tsx   # Framer Motion hero dengan scroll animations
│   │       │   ├── banner-carousel.tsx # Auto-play banner carousel promosi
│   │       │   └── featured-products.tsx # Grid produk unggulan
│   │       ├── catalog/
│   │       │   ├── product-grid.tsx   # Responsive grid dengan skeleton loading
│   │       │   ├── product-card.tsx   # Card produk: foto hover, harga, badge diskon
│   │       │   ├── filter-sidebar.tsx # Filter: kategori, harga slider, ukuran checkbox
│   │       │   └── sort-dropdown.tsx  # Sort: terbaru, harga termurah, terlaris
│   │       ├── product/
│   │       │   ├── photo-carousel.tsx # Carousel foto produk dengan zoom
│   │       │   ├── variant-selector.tsx # Pilih ukuran (36-45) dan warna dengan stok indicator
│   │       │   └── add-to-cart-button.tsx # Button dengan animasi + quantity selector
│   │       ├── cart/
│   │       │   ├── cart-drawer.tsx    # Slide-in cart drawer dari kanan (Sheet)
│   │       │   └── cart-item-row.tsx  # Item dengan edit qty + remove
│   │       ├── checkout/
│   │       │   ├── address-form.tsx   # Form alamat dengan autocomplete provinsi/kota
│   │       │   ├── shipping-options.tsx # Pilih kurir + estimasi ongkir dari RajaOngkir
│   │       │   └── payment-summary.tsx # Ringkasan order + trigger Midtrans Snap
│   │       ├── order/
│   │       │   ├── order-card.tsx     # Card order di list pesanan pembeli
│   │       │   └── tracking-timeline.tsx # Visual timeline status pengiriman
│   │       └── dashboard/
│   │           ├── sales-chart.tsx    # Recharts line chart penjualan harian/mingguan
│   │           ├── stats-cards.tsx    # Card: revenue, orders, produk terjual
│   │           ├── order-table.tsx    # TanStack Table untuk order management
│   │           └── low-stock-alert.tsx # Alert varian dengan stok kurang dari 5
│   │
│   ├── hooks/
│   │   ├── use-cart.ts                # Zustand cart store hook + localStorage persistence
│   │   ├── use-auth.ts                # Better-auth session hook
│   │   ├── use-upload.ts              # Presigned URL fetch + upload progress tracker
│   │   ├── use-ongkir.ts              # RajaOngkir kalkulasi dengan debounce 500ms
│   │   └── use-midtrans.ts            # Load Midtrans Snap script + openSnap() trigger
│   │
│   ├── stores/
│   │   └── cart.store.ts              # Zustand store: items, addItem, removeItem, updateQty, clearCart
│   │
│   └── types/
│       ├── index.ts                   # Re-export semua types
│       ├── product.ts                 # ProductWithVariants, ProductCard, FilterParams
│       ├── order.ts                   # OrderStatus enum, OrderWithItems, TrackingEvent
│       └── midtrans.d.ts              # Type definitions untuk Midtrans Snap global object
│
├── drizzle/
│   └── migrations/                    # SQL migration files (auto-generated)
│
└── worker/                            # Railway worker service (process terpisah)
    ├── package.json
    ├── index.ts                       # BullMQ worker bootstrap
    └── Dockerfile                     # Railway deployment config
```

---

## 4. Database Schema

### DDL (PostgreSQL 16)

```sql
-- ============================================================
-- Fashion Footwear Local Brand Marketplace
-- PostgreSQL 16 Compatible
-- ============================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ============================================================
-- USERS & AUTHENTICATION
-- ============================================================

CREATE TABLE users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email varchar(255) UNIQUE,
  phone varchar(20) UNIQUE,
  full_name varchar(255) NOT NULL,
  avatar_url text,
  role varchar(20) NOT NULL DEFAULT 'buyer' CHECK (role IN ('buyer', 'seller', 'admin')),
  is_active boolean NOT NULL DEFAULT true,
  is_email_verified boolean NOT NULL DEFAULT false,
  is_phone_verified boolean NOT NULL DEFAULT false,
  province varchar(100),
  city varchar(100),
  preferences jsonb DEFAULT '{}',
  metadata jsonb DEFAULT '{}',
  deleted_at timestamp,
  created_at timestamp NOT NULL DEFAULT now(),
  updated_at timestamp NOT NULL DEFAULT now(),
  CONSTRAINT users_email_or_phone CHECK (email IS NOT NULL OR phone IS NOT NULL)
);

CREATE UNIQUE INDEX idx_users_email_active ON users(email) WHERE deleted_at IS NULL AND email IS NOT NULL;
CREATE UNIQUE INDEX idx_users_phone_active ON users(phone) WHERE deleted_at IS NULL AND phone IS NOT NULL;
CREATE INDEX idx_users_role ON users(role) WHERE deleted_at IS NULL;
CREATE INDEX idx_users_metadata_gin ON users USING gin(metadata);

CREATE TABLE sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token text NOT NULL UNIQUE,
  ip_address varchar(45),
  user_agent text,
  expires_at timestamp NOT NULL,
  created_at timestamp NOT NULL DEFAULT now(),
  updated_at timestamp NOT NULL DEFAULT now()
);

CREATE INDEX idx_sessions_user_id ON sessions(user_id);
CREATE INDEX idx_sessions_token ON sessions(token);
CREATE INDEX idx_sessions_expires_at ON sessions(expires_at);

CREATE TABLE otp_verifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  identifier varchar(255) NOT NULL,
  identifier_type varchar(10) NOT NULL CHECK (identifier_type IN ('email', 'phone')),
  otp_code varchar(10) NOT NULL,
  purpose varchar(30) NOT NULL CHECK (purpose IN ('register', 'login', 'reset_password', 'verify_phone')),
  is_used boolean NOT NULL DEFAULT false,
  attempt_count integer NOT NULL DEFAULT 0 CHECK (attempt_count <= 5),
  expires_at timestamp NOT NULL,
  used_at timestamp,
  created_at timestamp NOT NULL DEFAULT now()
);

CREATE INDEX idx_otp_identifier ON otp_verifications(identifier, identifier_type);
CREATE INDEX idx_otp_expires ON otp_verifications(expires_at) WHERE is_used = false;

-- ============================================================
-- USER ADDRESSES
-- ============================================================

CREATE TABLE user_addresses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  label varchar(50) NOT NULL DEFAULT 'Rumah' CHECK (label IN ('Rumah', 'Kantor', 'Kos', 'Lainnya')),
  recipient_name varchar(255) NOT NULL,
  phone varchar(20) NOT NULL,
  address_line text NOT NULL,
  kelurahan varchar(100),
  kecamatan varchar(100),
  city varchar(100) NOT NULL,
  province varchar(100) NOT NULL,
  postal_code varchar(10) NOT NULL,
  rajaongkir_city_id integer,
  is_default boolean NOT NULL DEFAULT false,
  created_at timestamp NOT NULL DEFAULT now(),
  updated_at timestamp NOT NULL DEFAULT now()
);

CREATE INDEX idx_user_addresses_user_id ON user_addresses(user_id);
CREATE INDEX idx_user_addresses_default ON user_addresses(user_id, is_default) WHERE is_default = true;

-- ============================================================
-- SELLER PROFILES
-- ============================================================

CREATE TABLE seller_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  brand_name varchar(255) NOT NULL UNIQUE,
  brand_slug varchar(255) NOT NULL UNIQUE,
  brand_logo_url text,
  brand_banner_url text,
  brand_description text,
  province varchar(100),
  city varchar(100),
  whatsapp_number varchar(20),
  wa_me_link text GENERATED ALWAYS AS (
    CASE WHEN whatsapp_number IS NOT NULL
    THEN 'https://wa.me/' || regexp_replace(whatsapp_number, '^\+', '')
    ELSE NULL END
  ) STORED,
  is_verified boolean NOT NULL DEFAULT false,
  is_active boolean NOT NULL DEFAULT true,
  total_products integer NOT NULL DEFAULT 0,
  total_orders_fulfilled integer NOT NULL DEFAULT 0,
  average_rating numeric(3,2) CHECK (average_rating >= 1.0 AND average_rating <= 5.0),
  rating_count integer NOT NULL DEFAULT 0,
  bank_name varchar(100),
  bank_account_number varchar(50),
  bank_account_name varchar(255),
  metadata jsonb DEFAULT '{}',
  created_at timestamp NOT NULL DEFAULT now(),
  updated_at timestamp NOT NULL DEFAULT now()
);

CREATE INDEX idx_seller_profiles_user_id ON seller_profiles(user_id);
CREATE INDEX idx_seller_profiles_slug ON seller_profiles(brand_slug);
CREATE INDEX idx_seller_profiles_active ON seller_profiles(is_active, is_verified) WHERE is_active = true;

-- ============================================================
-- CATEGORIES
-- ============================================================

CREATE TABLE categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id uuid REFERENCES categories(id) ON DELETE SET NULL,
  name varchar(100) NOT NULL,
  slug varchar(100) NOT NULL UNIQUE,
  icon_url text,
  display_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamp NOT NULL DEFAULT now(),
  updated_at timestamp NOT NULL DEFAULT now()
);

CREATE INDEX idx_categories_parent_id ON categories(parent_id);
CREATE INDEX idx_categories_slug ON categories(slug);
CREATE INDEX idx_categories_active ON categories(is_active, display_order) WHERE is_active = true;

INSERT INTO categories (id, name, slug, display_order) VALUES
  (gen_random_uuid(), 'Sendal', 'sendal', 1),
  (gen_random_uuid(), 'Sepatu', 'sepatu', 2);

-- ============================================================
-- PRODUCTS
-- ============================================================

CREATE TABLE products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id uuid NOT NULL REFERENCES seller_profiles(id) ON DELETE RESTRICT,
  category_id uuid NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
  name varchar(255) NOT NULL,
  slug varchar(255) NOT NULL,
  description text,
  material varchar(100),
  brand_label varchar(100),
  base_price_idr integer NOT NULL CHECK (base_price_idr >= 0),
  sale_price_idr integer CHECK (sale_price_idr >= 0),
  is_on_sale boolean NOT NULL DEFAULT false,
  status varchar(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'archived', 'out_of_stock')),
  weight_gram integer CHECK (weight_gram > 0),
  total_stock integer NOT NULL DEFAULT 0,
  total_sold integer NOT NULL DEFAULT 0,
  average_rating numeric(3,2) CHECK (average_rating >= 1.0 AND average_rating <= 5.0),
  rating_count integer NOT NULL DEFAULT 0,
  view_count integer NOT NULL DEFAULT 0,
  is_featured boolean NOT NULL DEFAULT false,
  metadata jsonb DEFAULT '{}',
  search_vector tsvector GENERATED ALWAYS AS (
    to_tsvector('indonesian', coalesce(name, '') || ' ' || coalesce(description, '') || ' ' || coalesce(brand_label, ''))
  ) STORED,
  deleted_at timestamp,
  created_at timestamp NOT NULL DEFAULT now(),
  updated_at timestamp NOT NULL DEFAULT now(),
  UNIQUE(seller_id, slug)
);

CREATE INDEX idx_products_seller_id ON products(seller_id);
CREATE INDEX idx_products_category_id ON products(category_id);
CREATE INDEX idx_products_status ON products(status) WHERE deleted_at IS NULL;
CREATE INDEX idx_products_featured ON products(is_featured, created_at DESC) WHERE is_featured = true AND deleted_at IS NULL;
CREATE INDEX idx_products_price ON products(base_price_idr, sale_price_idr) WHERE deleted_at IS NULL;
CREATE INDEX idx_products_search_gin ON products USING gin(search_vector);

CREATE TABLE product_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  image_url text NOT NULL,
  cloudflare_r2_key text,
  alt_text varchar(255),
  display_order integer NOT NULL DEFAULT 0,
  is_primary boolean NOT NULL DEFAULT false,
  created_at timestamp NOT NULL DEFAULT now()
);

CREATE INDEX idx_product_images_product_id ON product_images(product_id);
CREATE INDEX idx_product_images_primary ON product_images(product_id, is_primary) WHERE is_primary = true;

CREATE TABLE product_variants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  size varchar(10) NOT NULL CHECK (size IN ('36','37','38','39','40','41','42','43','44','45','36-37','38-39','40-41','42-43','FREE SIZE')),
  color varchar(50) NOT NULL,
  color_hex varchar(7),
  sku varchar(100) NOT NULL UNIQUE,
  price_idr integer CHECK (price_idr >= 0),
  stock integer NOT NULL DEFAULT 0 CHECK (stock >= 0),
  weight_gram integer CHECK (weight_gram > 0),
  image_url text,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamp NOT NULL DEFAULT now(),
  updated_at timestamp NOT NULL DEFAULT now(),
  UNIQUE(product_id, size, color)
);

CREATE INDEX idx_product_variants_product_id ON product_variants(product_id);
CREATE INDEX idx_product_variants_sku ON product_variants(sku);
CREATE INDEX idx_product_variants_stock ON product_variants(product_id, stock) WHERE stock > 0 AND is_active = true;

-- ============================================================
-- BANNERS / HERO CAROUSEL
-- ============================================================

CREATE TABLE banners (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title varchar(255) NOT NULL,
  subtitle varchar(255),
  image_url text NOT NULL,
  image_mobile_url text,
  link_url text,
  link_type varchar(20) DEFAULT 'external' CHECK (link_type IN ('external', 'product', 'category', 'none')),
  linked_entity_id uuid,
  position varchar(20) NOT NULL DEFAULT 'hero' CHECK (position IN ('hero', 'mid_banner', 'side_banner', 'popup')),
  display_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  starts_at timestamp,
  ends_at timestamp,
  created_at timestamp NOT NULL DEFAULT now(),
  updated_at timestamp NOT NULL DEFAULT now()
);

CREATE INDEX idx_banners_active_position ON banners(position, display_order) WHERE is_active = true;
CREATE INDEX idx_banners_schedule ON banners(starts_at, ends_at) WHERE is_active = true;

-- ============================================================
-- CARTS
-- ============================================================

CREATE TABLE carts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  session_token varchar(255),
  expires_at timestamp,
  created_at timestamp NOT NULL DEFAULT now(),
  updated_at timestamp NOT NULL DEFAULT now(),
  CONSTRAINT cart_owner CHECK (user_id IS NOT NULL OR session_token IS NOT NULL)
);

CREATE INDEX idx_carts_user_id ON carts(user_id);
CREATE INDEX idx_carts_session_token ON carts(session_token) WHERE session_token IS NOT NULL;

CREATE TABLE cart_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cart_id uuid NOT NULL REFERENCES carts(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  variant_id uuid NOT NULL REFERENCES product_variants(id) ON DELETE CASCADE,
  quantity integer NOT NULL DEFAULT 1 CHECK (quantity > 0 AND quantity <= 100),
  price_idr integer NOT NULL CHECK (price_idr >= 0),
  created_at timestamp NOT NULL DEFAULT now(),
  updated_at timestamp NOT NULL DEFAULT now(),
  UNIQUE(cart_id, variant_id)
);

CREATE INDEX idx_cart_items_cart_id ON cart_items(cart_id);
CREATE INDEX idx_cart_items_variant_id ON cart_items(variant_id);

-- ============================================================
-- COUPONS
-- ============================================================

CREATE TABLE coupons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id uuid REFERENCES seller_profiles(id) ON DELETE CASCADE,
  code varchar(50) NOT NULL UNIQUE,
  description varchar(255),
  discount_type varchar(20) NOT NULL CHECK (discount_type IN ('percentage', 'fixed_idr', 'free_shipping')),
  discount_value integer NOT NULL CHECK (discount_value > 0),
  max_discount_idr integer,
  min_order_idr integer NOT NULL DEFAULT 0,
  usage_limit integer,
  usage_count integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  starts_at timestamp,
  expires_at timestamp,
  created_at timestamp NOT NULL DEFAULT now(),
  updated_at timestamp NOT NULL DEFAULT now()
);

CREATE INDEX idx_coupons_code ON coupons(code) WHERE is_active = true;
CREATE INDEX idx_coupons_seller_id ON coupons(seller_id);

-- ============================================================
-- ORDERS
-- ============================================================

CREATE TABLE orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number varchar(50) NOT NULL UNIQUE,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  seller_id uuid NOT NULL REFERENCES seller_profiles(id) ON DELETE RESTRICT,
  coupon_id uuid REFERENCES coupons(id) ON DELETE SET NULL,
  status varchar(30) NOT NULL DEFAULT 'pending_payment' CHECK (status IN (
    'pending_payment', 'payment_confirmed', 'processing',
    'packed', 'shipped', 'in_transit', 'delivered',
    'completed', 'cancelled', 'refund_requested', 'refunded'
  )),
  subtotal_idr integer NOT NULL CHECK (subtotal_idr >= 0),
  shipping_cost_idr integer NOT NULL DEFAULT 0 CHECK (shipping_cost_idr >= 0),
  discount_idr integer NOT NULL DEFAULT 0 CHECK (discount_idr >= 0),
  total_idr integer NOT NULL CHECK (total_idr >= 0),
  shipping_address jsonb NOT NULL,
  shipping_courier varchar(50),
  shipping_service varchar(50),
  tracking_number varchar(100),
  rajaongkir_waybill_response jsonb,
  estimated_delivery_date date,
  notes text,
  payment_method varchar(50),
  payment_channel varchar(50),
  is_cod boolean NOT NULL DEFAULT false,
  metadata jsonb DEFAULT '{}',
  packed_at timestamp,
  shipped_at timestamp,
  delivered_at timestamp,
  completed_at timestamp,
  cancelled_at timestamp,
  cancellation_reason text,
  deleted_at timestamp,
  created_at timestamp NOT NULL DEFAULT now(),
  updated_at timestamp NOT NULL DEFAULT now()
);

CREATE INDEX idx_orders_user_id ON orders(user_id);
CREATE INDEX idx_orders_seller_id ON orders(seller_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_order_number ON orders(order_number);
CREATE INDEX idx_orders_created_at ON orders(created_at DESC);

CREATE TABLE order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  variant_id uuid NOT NULL REFERENCES product_variants(id) ON DELETE RESTRICT,
  product_name varchar(255) NOT NULL,
  variant_size varchar(10) NOT NULL,
  variant_color varchar(50) NOT NULL,
  product_image_url text,
  sku varchar(100) NOT NULL,
  quantity integer NOT NULL CHECK (quantity > 0),
  unit_price_idr integer NOT NULL CHECK (unit_price_idr >= 0),
  subtotal_idr integer NOT NULL CHECK (subtotal_idr >= 0),
  created_at timestamp NOT NULL DEFAULT now()
);

CREATE INDEX idx_order_items_order_id ON order_items(order_id);
CREATE INDEX idx_order_items_product_id ON order_items(product_id);

-- ============================================================
-- PAYMENTS
-- ============================================================

CREATE TABLE payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL UNIQUE REFERENCES orders(id) ON DELETE RESTRICT,
  gateway varchar(20) NOT NULL CHECK (gateway IN ('midtrans', 'tripay', 'cod', 'manual')),
  gateway_transaction_id varchar(255) UNIQUE,
  gateway_order_id varchar(255),
  payment_type varchar(50),
  payment_channel varchar(50),
  amount_idr integer NOT NULL CHECK (amount_idr >= 0),
  status varchar(20) NOT NULL DEFAULT 'pending' CHECK (status IN (
    'pending', 'challenge', 'capture', 'settlement',
    'deny', 'cancel', 'expire', 'failure', 'refund'
  )),
  va_number varchar(100),
  qr_code_url text,
  deeplink_url text,
  expiry_time timestamp,
  paid_at timestamp,
  gateway_response jsonb DEFAULT '{}',
  created_at timestamp NOT NULL DEFAULT now(),
  updated_at timestamp NOT NULL DEFAULT now()
);

CREATE INDEX idx_payments_order_id ON payments(order_id);
CREATE INDEX idx_payments_gateway_transaction_id ON payments(gateway_transaction_id);
CREATE INDEX idx_payments_status ON payments(status);

-- ============================================================
-- ORDER STATUS HISTORY & SHIPPING TRACKING
-- ============================================================

CREATE TABLE order_status_histories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  previous_status varchar(30),
  new_status varchar(30) NOT NULL,
  note text,
  changed_by_user_id uuid REFERENCES users(id) ON DELETE SET NULL,
  is_notified boolean NOT NULL DEFAULT false,
  created_at timestamp NOT NULL DEFAULT now()
);

CREATE INDEX idx_order_status_histories_order_id ON order_status_histories(order_id);

CREATE TABLE shipping_trackings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  tracking_number varchar(100) NOT NULL,
  courier varchar(50) NOT NULL CHECK (courier IN ('jne', 'jnt', 'sicepat', 'anteraja', 'pos', 'tiki', 'ninja', 'other')),
  rajaongkir_last_response jsonb,
  current_status varchar(100),
  current_description text,
  last_checked_at timestamp,
  is_delivered boolean NOT NULL DEFAULT false,
  delivered_at timestamp,
  created_at timestamp NOT NULL DEFAULT now(),
  updated_at timestamp NOT NULL DEFAULT now()
);

CREATE INDEX idx_shipping_trackings_order_id ON shipping_trackings(order_id);
CREATE INDEX idx_shipping_trackings_pending ON shipping_trackings(last_checked_at) WHERE is_delivered = false;

-- ============================================================
-- PRODUCT REVIEWS
-- ============================================================

CREATE TABLE product_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  order_item_id uuid NOT NULL UNIQUE REFERENCES order_items(id) ON DELETE CASCADE,
  rating integer NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment text,
  image_urls jsonb DEFAULT '[]',
  is_verified_purchase boolean NOT NULL DEFAULT true,
  seller_reply text,
  seller_reply_at timestamp,
  is_visible boolean NOT NULL DEFAULT true,
  created_at timestamp NOT NULL DEFAULT now(),
  updated_at timestamp NOT NULL DEFAULT now()
);

CREATE INDEX idx_product_reviews_product_id ON product_reviews(product_id);
CREATE INDEX idx_product_reviews_rating ON product_reviews(product_id, rating) WHERE is_visible = true;

-- ============================================================
-- WISHLISTS
-- ============================================================

CREATE TABLE wishlists (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  created_at timestamp NOT NULL DEFAULT now(),
  UNIQUE(user_id, product_id)
);

CREATE INDEX idx_wishlists_user_id ON wishlists(user_id);

-- ============================================================
-- NOTIFICATIONS
-- ============================================================

CREATE TABLE notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type varchar(50) NOT NULL CHECK (type IN (
    'order_placed', 'payment_confirmed', 'order_packed',
    'order_shipped', 'order_delivered', 'order_completed',
    'order_cancelled', 'review_request', 'promo', 'system'
  )),
  title varchar(255) NOT NULL,
  body text NOT NULL,
  image_url text,
  reference_type varchar(50),
  reference_id uuid,
  channel varchar(20) NOT NULL DEFAULT 'in_app' CHECK (channel IN ('in_app', 'push', 'whatsapp', 'email')),
  is_read boolean NOT NULL DEFAULT false,
  read_at timestamp,
  sent_at timestamp,
  metadata jsonb DEFAULT '{}',
  created_at timestamp NOT NULL DEFAULT now()
);

CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_unread ON notifications(user_id, is_read, created_at DESC) WHERE is_read = false;

-- ============================================================
-- SELLER DAILY SALES ANALYTICS
-- ============================================================

CREATE TABLE seller_daily_sales (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id uuid NOT NULL REFERENCES seller_profiles(id) ON DELETE CASCADE,
  sale_date date NOT NULL,
  total_orders integer NOT NULL DEFAULT 0,
  total_revenue_idr integer NOT NULL DEFAULT 0,
  total_items_sold integer NOT NULL DEFAULT 0,
  cancelled_orders integer NOT NULL DEFAULT 0,
  new_customers integer NOT NULL DEFAULT 0,
  created_at timestamp NOT NULL DEFAULT now(),
  updated_at timestamp NOT NULL DEFAULT now(),
  UNIQUE(seller_id, sale_date)
);

CREATE INDEX idx_seller_daily_sales_seller_date ON seller_daily_sales(seller_id, sale_date DESC);

-- ============================================================
-- FILE UPLOADS
-- ============================================================

CREATE TABLE file_uploads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id) ON DELETE SET NULL,
  original_filename varchar(255) NOT NULL,
  stored_filename varchar(255) NOT NULL,
  r2_bucket varchar(100) NOT NULL DEFAULT 'fashion-footwear-assets',
  r2_key text NOT NULL UNIQUE,
  public_url text NOT NULL,
  mime_type varchar(100) NOT NULL,
  file_size_bytes integer NOT NULL CHECK (file_size_bytes > 0),
  entity_type varchar(50) CHECK (entity_type IN ('product_image', 'avatar', 'banner', 'review_image', 'brand_logo', 'brand_banner')),
  entity_id uuid,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamp NOT NULL DEFAULT now()
);

CREATE INDEX idx_file_uploads_entity ON file_uploads(entity_type, entity_id);
CREATE INDEX idx_file_uploads_r2_key ON file_uploads(r2_key);

-- ============================================================
-- AUDIT LOGS
-- ============================================================

CREATE TABLE audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  table_name varchar(100) NOT NULL,
  record_id uuid NOT NULL,
  action varchar(10) NOT NULL CHECK (action IN ('INSERT', 'UPDATE', 'DELETE')),
  old_values jsonb,
  new_values jsonb,
  changed_by_user_id uuid REFERENCES users(id) ON DELETE SET NULL,
  ip_address varchar(45),
  user_agent text,
  created_at timestamp NOT NULL DEFAULT now()
);

CREATE INDEX idx_audit_logs_table_record ON audit_logs(table_name, record_id);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at DESC);

-- ============================================================
-- TRIGGERS
-- ============================================================

CREATE OR REPLACE FUNCTION fn_set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();
CREATE TRIGGER trg_sessions_updated_at BEFORE UPDATE ON sessions FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();
CREATE TRIGGER trg_seller_profiles_updated_at BEFORE UPDATE ON seller_profiles FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();
CREATE TRIGGER trg_products_updated_at BEFORE UPDATE ON products FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();
CREATE TRIGGER trg_product_variants_updated_at BEFORE UPDATE ON product_variants FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();
CREATE TRIGGER trg_orders_updated_at BEFORE UPDATE ON orders FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();
CREATE TRIGGER trg_payments_updated_at BEFORE UPDATE ON payments FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();
CREATE TRIGGER trg_carts_updated_at BEFORE UPDATE ON carts FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();
CREATE TRIGGER trg_cart_items_updated_at BEFORE UPDATE ON cart_items FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();
CREATE TRIGGER trg_shipping_trackings_updated_at BEFORE UPDATE ON shipping_trackings FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();
CREATE TRIGGER trg_seller_daily_sales_updated_at BEFORE UPDATE ON seller_daily_sales FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();
CREATE TRIGGER trg_user_addresses_updated_at BEFORE UPDATE ON user_addresses FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();
CREATE TRIGGER trg_coupons_updated_at BEFORE UPDATE ON coupons FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();
CREATE TRIGGER trg_categories_updated_at BEFORE UPDATE ON categories FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();
CREATE TRIGGER trg_banners_updated_at BEFORE UPDATE ON banners FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();
CREATE TRIGGER trg_product_reviews_updated_at BEFORE UPDATE ON product_reviews FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();

CREATE OR REPLACE FUNCTION fn_audit_log()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    INSERT INTO audit_logs(table_name, record_id, action, old_values)
    VALUES (TG_TABLE_NAME, OLD.id, 'DELETE', to_jsonb(OLD));
    RETURN OLD;
  ELSIF TG_OP = 'UPDATE' THEN
    INSERT INTO audit_logs(table_name, record_id, action, old_values, new_values)
    VALUES (TG_TABLE_NAME, NEW.id, 'UPDATE', to_jsonb(OLD), to_jsonb(NEW));
    RETURN NEW;
  ELSIF TG_OP = 'INSERT' THEN
    INSERT INTO audit_logs(table_name, record_id, action, new_values)
    VALUES (TG_TABLE_NAME, NEW.id, 'INSERT', to_jsonb(NEW));
    RETURN NEW;
  END IF;
  RETURN NULL;
END;
$$;

CREATE TRIGGER trg_audit_orders AFTER INSERT OR UPDATE OR DELETE ON orders FOR EACH ROW EXECUTE FUNCTION fn_audit_log();
CREATE TRIGGER trg_audit_payments AFTER INSERT OR UPDATE OR DELETE ON payments FOR EACH ROW EXECUTE FUNCTION fn_audit_log();
CREATE TRIGGER trg_audit_users AFTER INSERT OR UPDATE OR DELETE ON users FOR EACH ROW EXECUTE FUNCTION fn_audit_log();

CREATE OR REPLACE FUNCTION fn_generate_order_number()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.order_number IS NULL OR NEW.order_number = '' THEN
    NEW.order_number = 'ORD-' || to_char(now(), 'YYYYMMDD') || '-' || upper(substring(gen_random_uuid()::text, 1, 8));
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_orders_order_number BEFORE INSERT ON orders FOR EACH ROW EXECUTE FUNCTION fn_generate_order_number();
```

### ERD (Mermaid)

```mermaid
erDiagram
  USERS {
    uuid id PK
    varchar email UK
    varchar phone UK
    varchar full_name
    varchar role
    boolean is_active
    boolean is_email_verified
    boolean is_phone_verified
    jsonb preferences
    jsonb metadata
    timestamp deleted_at
    timestamp created_at
    timestamp updated_at
  }

  SESSIONS {
    uuid id PK
    uuid user_id FK
    text token UK
    varchar ip_address
    timestamp expires_at
    timestamp created_at
  }

  OTP_VERIFICATIONS {
    uuid id PK
    varchar identifier
    varchar identifier_type
    varchar otp_code
    varchar purpose
    boolean is_used
    integer attempt_count
    timestamp expires_at
    timestamp created_at
  }

  USER_ADDRESSES {
    uuid id PK
    uuid user_id FK
    varchar label
    varchar recipient_name
    varchar phone
    text address_line
    varchar city
    varchar province
    varchar postal_code
    integer rajaongkir_city_id
    boolean is_default
  }

  SELLER_PROFILES {
    uuid id PK
    uuid user_id FK UK
    varchar brand_name UK
    varchar brand_slug UK
    text brand_logo_url
    varchar whatsapp_number
    text wa_me_link
    boolean is_verified
    boolean is_active
    numeric average_rating
    varchar bank_name
    varchar bank_account_number
  }

  CATEGORIES {
    uuid id PK
    uuid parent_id FK
    varchar name
    varchar slug UK
    integer display_order
    boolean is_active
  }

  PRODUCTS {
    uuid id PK
    uuid seller_id FK
    uuid category_id FK
    varchar name
    varchar slug
    text description
    varchar material
    integer base_price_idr
    integer sale_price_idr
    boolean is_on_sale
    varchar status
    integer total_stock
    integer total_sold
    numeric average_rating
    boolean is_featured
    tsvector search_vector
    timestamp deleted_at
  }

  PRODUCT_IMAGES {
    uuid id PK
    uuid product_id FK
    text image_url
    text cloudflare_r2_key
    integer display_order
    boolean is_primary
  }

  PRODUCT_VARIANTS {
    uuid id PK
    uuid product_id FK
    varchar size
    varchar color
    varchar color_hex
    varchar sku UK
    integer price_idr
    integer stock
    boolean is_active
  }

  BANNERS {
    uuid id PK
    varchar title
    text image_url
    text image_mobile_url
    varchar position
    integer display_order
    boolean is_active
    timestamp starts_at
    timestamp ends_at
  }

  CARTS {
    uuid id PK
    uuid user_id FK
    varchar session_token
    timestamp expires_at
  }

  CART_ITEMS {
    uuid id PK
    uuid cart_id FK
    uuid product_id FK
    uuid variant_id FK
    integer quantity
    integer price_idr
  }

  COUPONS {
    uuid id PK
    uuid seller_id FK
    varchar code UK
    varchar discount_type
    integer discount_value
    integer min_order_idr
    integer usage_count
    boolean is_active
    timestamp expires_at
  }

  ORDERS {
    uuid id PK
    varchar order_number UK
    uuid user_id FK
    uuid seller_id FK
    uuid coupon_id FK
    varchar status
    integer subtotal_idr
    integer shipping_cost_idr
    integer discount_idr
    integer total_idr
    jsonb shipping_address
    varchar shipping_courier
    varchar tracking_number
    boolean is_cod
    timestamp packed_at
    timestamp shipped_at
    timestamp delivered_at
  }

  ORDER_ITEMS {
    uuid id PK
    uuid order_id FK
    uuid product_id FK
    uuid variant_id FK
    varchar product_name
    varchar variant_size
    varchar variant_color
    varchar sku
    integer quantity
    integer unit_price_idr
    integer subtotal_idr
  }

  PAYMENTS {
    uuid id PK
    uuid order_id FK UK
    varchar gateway
    varchar gateway_transaction_id UK
    integer amount_idr
    varchar status
    varchar va_number
    text qr_code_url
    timestamp paid_at
    jsonb gateway_response
  }

  ORDER_STATUS_HISTORIES {
    uuid id PK
    uuid order_id FK
    varchar previous_status
    varchar new_status
    text note
    uuid changed_by_user_id FK
    boolean is_notified
    timestamp created_at
  }

  SHIPPING_TRACKINGS {
    uuid id PK
    uuid order_id FK
    varchar tracking_number
    varchar courier
    jsonb rajaongkir_last_response
    varchar current_status
    boolean is_delivered
    timestamp delivered_at
  }

  PRODUCT_REVIEWS {
    uuid id PK
    uuid product_id FK
    uuid user_id FK
    uuid order_item_id FK UK
    integer rating
    text comment
    jsonb image_urls
    boolean is_verified_purchase
    text seller_reply
    boolean is_visible
  }

  WISHLISTS {
    uuid id PK
    uuid user_id FK
    uuid product_id FK
    timestamp created_at
  }

  NOTIFICATIONS {
    uuid id PK
    uuid user_id FK
    varchar type
    varchar title
    text body
    varchar channel
    boolean is_read
    timestamp read_at
    jsonb metadata
  }

  SELLER_DAILY_SALES {
    uuid id PK
    uuid seller_id FK
    date sale_date
    integer total_orders
    integer total_revenue_idr
    integer total_items_sold
    integer cancelled_orders
  }

  FILE_UPLOADS {
    uuid id PK
    uuid user_id FK
    text r2_key UK
    text public_url
    varchar mime_type
    integer file_size_bytes
    varchar entity_type
    uuid entity_id
  }

  AUDIT_LOGS {
    uuid id PK
    varchar table_name
    uuid record_id
    varchar action
    jsonb old_values
    jsonb new_values
    uuid changed_by_user_id FK
    timestamp created_at
  }

  USERS ||--o{ SESSIONS : "has"
  USERS ||--o| SELLER_PROFILES : "owns"
  USERS ||--o{ USER_ADDRESSES : "has"
  USERS ||--o{ CARTS : "owns"
  USERS ||--o{ ORDERS : "places"
  USERS ||--o{ PRODUCT_REVIEWS : "writes"
  USERS ||--o{ WISHLISTS : "saves"
  USERS ||--o{ NOTIFICATIONS : "receives"
  USERS ||--o{ FILE_UPLOADS : "uploads"
  SELLER_PROFILES ||--o{ PRODUCTS : "lists"
  SELLER_PROFILES ||--o{ ORDERS : "receives"
  SELLER_PROFILES ||--o{ COUPONS : "creates"
  SELLER_PROFILES ||--o{ SELLER_DAILY_SALES : "tracks"
  CATEGORIES ||--o{ PRODUCTS : "classifies"
  CATEGORIES ||--o{ CATEGORIES : "parent_of"
  PRODUCTS ||--o{ PRODUCT_IMAGES : "has"
  PRODUCTS ||--o{ PRODUCT_VARIANTS : "has"
  PRODUCTS ||--o{ CART_ITEMS : "in"
  PRODUCTS ||--o{ ORDER_ITEMS : "appears_in"
  PRODUCTS ||--o{ PRODUCT_REVIEWS : "receives"
  PRODUCTS ||--o{ WISHLISTS : "saved_in"
  PRODUCT_VARIANTS ||--o{ CART_ITEMS : "selected_in"
  PRODUCT_VARIANTS ||--o{ ORDER_ITEMS : "sold_as"
  CARTS ||--o{ CART_ITEMS : "contains"
  ORDERS ||--o{ ORDER_ITEMS : "contains"
  ORDERS ||--|| PAYMENTS : "paid_via"
  ORDERS ||--o{ ORDER_STATUS_HISTORIES : "tracks"
  ORDERS ||--o| SHIPPING_TRACKINGS : "shipped_via"
  COUPONS ||--o{ ORDERS : "applied_to"
  ORDER_ITEMS ||--o| PRODUCT_REVIEWS : "reviewed_as"
```

---

## 5. API Contract

```typescript
// src/server/trpc.ts
import { initTRPC, TRPCError } from "@trpc/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { z } from "zod";
import superjson from "superjson";
import type { FetchCreateContextFnOptions } from "@trpc/server/adapters/fetch";

export async function createTRPCContext(opts: FetchCreateContextFnOptions) {
  const session = await auth.api.getSession({ headers: opts.req.headers });
  return { db, session, req: opts.req };
}

type Context = Awaited<ReturnType<typeof createTRPCContext>>;

const t = initTRPC.context<Context>().create({ transformer: superjson });

export const router = t.router;
export const publicProcedure = t.procedure;

export const protectedProcedure = t.procedure.use(({ ctx, next }) => {
  if (!ctx.session?.user) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: "Login diperlukan" });
  }
  return next({ ctx: { ...ctx, user: ctx.session.user } });
});

export const sellerProcedure = t.procedure.use(async ({ ctx, next }) => {
  if (!ctx.session?.user) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: "Login diperlukan" });
  }
  if (ctx.session.user.role !== "seller" && ctx.session.user.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Akses penjual diperlukan" });
  }
  return next({ ctx: { ...ctx, user: ctx.session.user } });
});

export const adminProcedure = t.procedure.use(async ({ ctx, next }) => {
  if (!ctx.session?.user) {
    throw new TRPCError({ code: "UNAUTHORIZED" });
  }
  if (ctx.session.user.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Akses admin diperlukan" });
  }
  return next({ ctx: { ...ctx, user: ctx.session.user } });
});
```

```typescript
// src/server/routers/auth.router.ts
import { router, publicProcedure, protectedProcedure } from "@/server/trpc";
import { z } from "zod";
import { sendOTP, verifyOTP } from "@/lib/fonnte";
import { db } from "@/lib/db";
import { otpVerifications, users } from "@/lib/db/schema";
import { eq, and, gt } from "drizzle-orm";
import { nanoid } from "nanoid";
import bcrypt from "bcryptjs";

export const authRouter = router({
  sendOtp: publicProcedure
    .input(z.object({
      identifier: z.string().min(9),
      identifierType: z.enum(["email", "phone"]),
      purpose: z.enum(["register", "login", "reset_password", "verify_phone"]),
    }))
    .mutation(async ({ input }) => {
      const otpCode = String(Math.floor(100000 + Math.random() * 900000));
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 menit

      await db.insert(otpVerifications).values({
        identifier: input.identifier,
        identifierType: input.identifierType,
        otpCode: otpCode,
        purpose: input.purpose,
        expiresAt,
      });

      if (input.identifierType === "phone") {
        await sendOTP({ phone: input.identifier, code: otpCode });
      }

      return { success: true, expiresAt };
    }),

  verifyOtp: publicProcedure
    .input(z.object({
      identifier: z.string(),
      identifierType: z.enum(["email", "phone"]),
      otpCode: z.string().length(6),
      purpose: z.enum(["register", "login", "reset_password", "verify_phone"]),
    }))
    .mutation(async ({ input }) => {
      const record = await db.query.otpVerifications.findFirst({
        where: and(
          eq(otpVerifications.identifier, input.identifier),
          eq(otpVerifications.identifierType, input.identifierType),
          eq(otpVerifications.otpCode, input.otpCode),
          eq(otpVerifications.purpose, input.purpose),
          eq(otpVerifications.isUsed, false),
          gt(otpVerifications.expiresAt, new Date()),
        ),
      });

      if (!record) {
        throw new Error("OTP tidak valid atau sudah kadaluarsa");
      }

      await db
        .update(otpVerifications)
        .set({ isUsed: true, usedAt: new Date() })
        .where(eq(otpVerifications.id, record.id));

      return { success: true, verified: true };
    }),

  getCurrentUser: protectedProcedure.query(async ({ ctx }) => {
    return ctx.user;
  }),

  logout: protectedProcedure.mutation(async ({ ctx }) => {
    await auth.api.signOut({ headers: ctx.req.headers });
    return { success: true };
  }),
});
```

```typescript
// src/server/routers/product.router.ts
import { router, publicProcedure, sellerProcedure } from "@/server/trpc";
import { z } from "zod";
import { db } from "@/lib/db";
import { products, productImages, productVariants, categories } from "@/lib/db/schema";
import { eq, and, gte, lte, ilike, desc, asc, inArray, isNull, sql } from "drizzle-orm";
import { slugify } from "@/lib/utils";

const FilterSchema = z.object({
  categorySlug: z.string().optional(),
  minPrice: z.number().optional(),
  maxPrice: z.number().optional(),
  sizes: z.array(z.string()).optional(),
  search: z.string().optional(),
  sortBy: z.enum(["newest", "price_asc", "price_desc", "popular"]).default("newest"),
  page: z.number().default(1),
  limit: z.number().max(48).default(24),
});

export const productRouter = router({
  getProducts: publicProcedure
    .input(FilterSchema)
    .query(async ({ input }) => {
      const offset = (input.page - 1) * input.limit;
      const conditions = [isNull(products.deletedAt), eq(products.status, "active")];

      if (input.categorySlug) {
        const cat = await db.query.categories.findFirst({
          where: eq(categories.slug, input.categorySlug),
        });
        if (cat) conditions.push(eq(products.categoryId, cat.id));
      }

      if (input.minPrice !== undefined) {
        conditions.push(gte(products.basePriceIdr, input.minPrice));
      }
      if (input.maxPrice !== undefined) {
        conditions.push(lte(products.basePriceIdr, input.maxPrice));
      }
      if (input.search) {
        conditions.push(
          sql`${products.searchVector} @@ plainto_tsquery('indonesian', ${input.search})`
        );
      }

      const orderMap = {
        newest: desc(products.createdAt),
        price_asc: asc(products.basePriceIdr),
        price_desc: desc(products.basePriceIdr),
        popular: desc(products.totalSold),
      };

      const [rows, countResult] = await Promise.all([
        db.query.products.findMany({
          where: and(...conditions),
          orderBy: orderMap[input.sortBy],
          limit: input.limit,
          offset,
          with: {
            images: { where: eq(productImages.isPrimary, true), limit: 1 },
            category: true,
          },
        }),
        db.select({ count: sql<number>`count(*)` })
          .from(products)
          .where(and(...conditions)),
      ]);

      return {
        products: rows,
        total: Number(countResult[0]?.count ?? 0),
        page: input.page,
        limit: input.limit,
      };
    }),

  getProductBySlug: publicProcedure
    .input(z.object({ slug: z.string() }))
    .query(async ({ input }) => {
      const product = await db.query.products.findFirst({
        where: and(
          eq(products.slug, input.slug),
          eq(products.status, "active"),
          isNull(products.deletedAt)
        ),
        with: {
          images: { orderBy: asc(productImages.displayOrder) },
          variants: { where: eq(productVariants.isActive, true) },
          category: true,
          seller: true,
        },
      });

      if (!product) {
        throw new Error("Produk tidak ditemukan");
      }

      await db
        .update(products)
        .set({ viewCount: sql`${products.viewCount} + 1` })
        .where(eq(products.id, product.id));

      return product;
    }),

  getFeaturedProducts: publicProcedure
    .input(z.object({ limit: z.number().max(12).default(8) }))
    .query(async ({ input }) => {
      return db.query.products.findMany({
        where: and(
          eq(products.isFeatured, true),
          eq(products.status, "active"),
          isNull(products.deletedAt)
        ),
        orderBy: desc(products.createdAt),
        limit: input.limit,
        with: {
          images: { where: eq(productImages.isPrimary, true), limit: 1 },
        },
      });
    }),

  createProduct: sellerProcedure
    .input(z.object({
      name: z.string().min(3).max(255),
      categoryId: z.string().uuid(),
      description: z.string().optional(),
      material: z.string().optional(),
      brandLabel: z.string().optional(),
      basePriceIdr: z.number().min(1000),
      salePriceIdr: z.number().optional(),
      isOnSale: z.boolean().default(false),
      weightGram: z.number().min(1).optional(),
      isFeatured: z.boolean().default(false),
    }))
    .mutation(async ({ input, ctx }) => {
      const sellerProfile = await db.query.sellerProfiles.findFirst({
        where: eq(sellerProfiles.userId, ctx.user.id),
      });
      if (!sellerProfile) throw new Error("Profil penjual tidak ditemukan");

      const slug = slugify(input.name);
      const product = await db.insert(products).values({
        ...input,
        sellerId: sellerProfile.id,
        slug,
        status: "draft",
      }).returning();

      return product[0];
    }),

  updateProduct: sellerProcedure
    .input(z.object({
      id: z.string().uuid(),
      name: z.string().min(3).max(255).optional(),
      description: z.string().optional(),
      material: z.string().optional(),
      basePriceIdr: z.number().min(1000).optional(),
      salePriceIdr: z.number().optional(),
      isOnSale: z.boolean().optional(),
      status: z.enum(["draft", "active", "archived"]).optional(),
      weightGram: z.number().min(1).optional(),
      isFeatured: z.boolean().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const { id, ...updates } = input;
      const sellerProfile = await db.query.sellerProfiles.findFirst({
        where: eq(sellerProfiles.userId, ctx.user.id),
      });
      if (!sellerProfile) throw new Error("Profil penjual tidak ditemukan");

      const product = await db.query.products.findFirst({
        where: and(eq(products.id, id), eq(products.sellerId, sellerProfile.id)),
      });
      if (!product) throw new Error("Produk tidak ditemukan atau bukan milik Anda");

      const result = await db
        .update(products)
        .set(updates)
        .where(eq(products.id, id))
        .returning();

      return result[0];
    }),

  deleteProduct: sellerProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ input, ctx }) => {
      const sellerProfile = await db.query.sellerProfiles.findFirst({
        where: eq(sellerProfiles.userId, ctx.user.id),
      });
      if (!sellerProfile) throw new Error("Profil penjual tidak ditemukan");

      await db
        .update(products)
        .set({ deletedAt: new Date(), status: "archived" })
        .where(and(eq(products.id, input.id), eq(products.sellerId, sellerProfile.id)));

      return { success: true };
    }),
});
```

```typescript
// src/server/routers/cart.router.ts
import { router, publicProcedure, protectedProcedure } from "@/server/trpc";
import { z } from "zod";
import { db } from "@/lib/db";
import { carts, cartItems, productVariants, products } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";

export const cartRouter = router({
  getCart: publicProcedure
    .input(z.object({ sessionToken: z.string().optional() }))
    .query(async ({ input, ctx }) => {
      const userId = ctx.session?.user?.id;
      const where = userId
        ? eq(carts.userId, userId)
        : input.sessionToken
        ? eq(carts.sessionToken, input.sessionToken)
        : null;

      if (!where) return { items: [], total: 0 };

      const cart = await db.query.carts.findFirst({
        where,
        with: {
          items: {
            with: {
              product: { with: { images: { limit: 1 } } },
              variant: true,
            },
          },
        },
      });

      if (!cart) return { items: [], total: 0 };

      const total = cart.items.reduce(
        (acc, item) => acc + item.priceIdr * item.quantity,
        0
      );

      return { cartId: cart.id, items: cart.items, total };
    }),

  addItem: publicProcedure
    .input(z.object({
      variantId: z.string().uuid(),
      quantity: z.number().min(1).max(100),
      sessionToken: z.string().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const userId = ctx.session?.user?.id;

      const variant = await db.query.productVariants.findFirst({
        where: and(eq(productVariants.id, input.variantId), eq(productVariants.isActive, true)),
      });
      if (!variant) throw new Error("Varian tidak tersedia");
      if (variant.stock < input.quantity) throw new Error("Stok tidak mencukupi");

      let cart = await db.query.carts.findFirst({
        where: userId
          ? eq(carts.userId, userId)
          : eq(carts.sessionToken, input.sessionToken ?? ""),
      });

      if (!cart) {
        const inserted = await db.insert(carts).values({
          userId: userId ?? null,
          sessionToken: !userId ? input.sessionToken : null,
          expiresAt: !userId ? new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) : null,
        }).returning();
        cart = inserted[0];
      }

      const priceIdr = variant.priceIdr ?? (await db.query.products.findFirst({
        where: eq(products.id, variant.productId),
      }))!.basePriceIdr;

      await db
        .insert(cartItems)
        .values({
          cartId: cart.id,
          productId: variant.productId,
          variantId: variant.id,
          quantity: input.quantity,
          priceIdr,
        })
        .onConflictDoUpdate({
          target: [cartItems.cartId, cartItems.variantId],
          set: { quantity: input.quantity, priceIdr },
        });

      return { success: true };
    }),

  updateQuantity: publicProcedure
    .input(z.object({
      cartItemId: z.string().uuid(),
      quantity: z.number().min(1).max(100),
    }))
    .mutation(async ({ input }) => {
      await db
        .update(cartItems)
        .set({ quantity: input.quantity })
        .where(eq(cartItems.id, input.cartItemId));
      return { success: true };
    }),

  removeItem: publicProcedure
    .input(z.object({ cartItemId: z.string().uuid() }))
    .mutation(async ({ input }) => {
      await db.delete(cartItems).where(eq(cartItems.id, input.cartItemId));
      return { success: true };
    }),

  syncCart: protectedProcedure
    .input(z.object({ sessionToken: z.string() }))
    .mutation(async ({ input, ctx }) => {
      const guestCart = await db.query.carts.findFirst({
        where: eq(carts.sessionToken, input.sessionToken),
        with: { items: true },
      });

      if (!guestCart) return { success: true, merged: 0 };

      let userCart = await db.query.carts.findFirst({
        where: eq(carts.userId, ctx.user.id),
      });

      if (!userCart) {
        const inserted = await db
          .update(carts)
          .set({ userId: ctx.user.id, sessionToken: null })
          .where(eq(carts.id, guestCart.id))
          .returning();
        return { success: true, merged: inserted.length };
      }

      for (const item of guestCart.items) {
        await db
          .insert(cartItems)
          .values({ ...item, cartId: userCart.id, id: undefined })
          .onConflictDoUpdate({
            target: [cartItems.cartId, cartItems.variantId],
            set: { quantity: item.quantity },
          });
      }

      await db.delete(carts).where(eq(carts.id, guestCart.id));
      return { success: true, merged: guestCart.items.length };
    }),
});
```

```typescript
// src/server/routers/checkout.router.ts
import { router, protectedProcedure } from "@/server/trpc";
import { z } from "zod";
import { db } from "@/lib/db";
import { orders, orderItems, payments, carts, cartItems, productVariants, products } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { createSnapToken } from "@/lib/midtrans";
import { getOngkir } from "@/lib/rajaongkir";

export const checkoutRouter = router({
  calculateShipping: protectedProcedure
    .input(z.object({
      destinationCityId: z.number(),
      weightGram: z.number().min(1),
      courier: z.enum(["jne", "jnt", "sicepat", "anteraja", "pos"]),
    }))
    .query(async ({ input }) => {
      const rates = await getOngkir({
        destination: input.destinationCityId,
        weight: input.weightGram,
        courier: input.courier,
      });
      return { rates };
    }),

  createOrder: protectedProcedure
    .input(z.object({
      addressId: z.string().uuid(),
      shippingCourier: z.string(),
      shippingService: z.string(),
      shippingCostIdr: z.number(),
      couponCode: z.string().optional(),
      notes: z.string().optional(),
      isCod: z.boolean().default(false),
    }))
    .mutation(async ({ input, ctx }) => {
      const cart = await db.query.carts.findFirst({
        where: eq(carts.userId, ctx.user.id),
        with: {
          items: {
            with: {
              variant: true,
              product: true,
            },
          },
        },
      });

      if (!cart || cart.items.length === 0) {
        throw new Error("Keranjang kosong");
      }

      const address = await db.query.userAddresses.findFirst({
        where: and(eq(userAddresses.id, input.addressId), eq(userAddresses.userId, ctx.user.id)),
      });
      if (!address) throw new Error("Alamat tidak ditemukan");

      const subtotal = cart.items.reduce((acc, item) => acc + item.priceIdr * item.quantity, 0);
      const total = subtotal + input.shippingCostIdr;

      const sellerId = cart.items[0].product.sellerId;

      const order = await db.insert(orders).values({
        userId: ctx.user.id,
        sellerId,
        subtotalIdr: subtotal,
        shippingCostIdr: input.shippingCostIdr,
        discountIdr: 0,
        totalIdr: total,
        shippingAddress: {
          recipientName: address.recipientName,
          phone: address.phone,
          addressLine: address.addressLine,
          city: address.city,
          province: address.province,
          postalCode: address.postalCode,
        },
        shippingCourier: input.shippingCourier,
        shippingService: input.shippingService,
        isCod: input.isCod,
        notes: input.notes ?? null,
        status: "pending_payment",
      }).returning();

      const createdOrder = order[0];

      await db.insert(orderItems).values(
        cart.items.map((item) => ({
          orderId: createdOrder.id,
          productId: item.productId,
          variantId: item.variantId,
          productName: item.product.name,
          variantSize: item.variant.size,
          variantColor: item.variant.color,
          productImageUrl: null,
          sku: item.variant.sku,
          quantity: item.quantity,
          unitPriceIdr: item.priceIdr,
          subtotalIdr: item.priceIdr * item.quantity,
        }))
      );

      await db.delete(carts).where(eq(carts.id, cart.id));

      return { orderId: createdOrder.id, orderNumber: createdOrder.orderNumber };
    }),

  createSnapToken: protectedProcedure
    .input(z.object({ orderId: z.string().uuid() }))
    .mutation(async ({ input, ctx }) => {
      const order = await db.query.orders.findFirst({
        where: and(eq(orders.id, input.orderId), eq(orders.userId, ctx.user.id)),
        with: { items: true },
      });

      if (!order) throw new Error("Order tidak ditemukan");
      if (order.status !== "pending_payment") throw new Error("Status order tidak valid");

      const snapToken = await createSnapToken({
        orderId: order.id,
        orderNumber: order.orderNumber,
        amount: order.totalIdr,
        customerName: ctx.user.name ?? "",
        customerEmail: ctx.user.email ?? "",
        items: order.items.map((item) => ({
          id: item.variantId,
          name: `${item.productName} - ${item.variantSize} ${item.variantColor}`,
          price: item.unitPriceIdr,
          quantity: item.quantity,
        })),
      });

      await db.insert(payments).values({
        orderId: order.id,
        gateway: "midtrans",
        amountIdr: order.totalIdr,
        status: "pending",
      }).onConflictDoNothing();

      return { snapToken };
    }),
});
```

```typescript
// src/server/routers/order.router.ts
import { router, protectedProcedure, sellerProcedure } from "@/server/trpc";
import { z } from "zod";
import { db } from "@/lib/db";
import { orders, orderStatusHistories, shippingTrackings } from "@/lib/db/schema";
import { eq, and, desc } from "drizzle-orm";
import { trackResi } from "@/lib/rajaongkir";

const ORDER_STATUS = ["pending_payment","payment_confirmed","processing","packed","shipped","in_transit","delivered","completed","cancelled","refund_requested","refunded"] as const;

export const orderRouter = router({
  getOrders: protectedProcedure
    .input(z.object({
      status: z.enum(ORDER_STATUS).optional(),
      page: z.number().default(1),
      limit: z.number().max(20).default(10),
    }))
    .query(async ({ input, ctx }) => {
      const offset = (input.page - 1) * input.limit;
      const conditions = [eq(orders.userId, ctx.user.id)];
      if (input.status) conditions.push(eq(orders.status, input.status));

      const rows = await db.query.orders.findMany({
        where: and(...conditions),
        orderBy: desc(orders.createdAt),
        limit: input.limit,
        offset,
        with: { items: { limit: 1, with: { product: { with: { images: { limit: 1 } } } } } },
      });

      return rows;
    }),

  getOrderById: protectedProcedure
    .input(z.object({ orderId: z.string().uuid() }))
    .query(async ({ input, ctx }) => {
      const order = await db.query.orders.findFirst({
        where: and(eq(orders.id, input.orderId), eq(orders.userId, ctx.user.id)),
        with: {
          items: { with: { product: { with: { images: { limit: 1 } } }, variant: true } },
          statusHistories: { orderBy: desc(orderStatusHistories.createdAt) },
          shippingTracking: true,
          payment: true,
        },
      });

      if (!order) throw new Error("Pesanan tidak ditemukan");
      return order;
    }),

  updateOrderStatus: sellerProcedure
    .input(z.object({
      orderId: z.string().uuid(),
      newStatus: z.enum(ORDER_STATUS),
      note: z.string().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const order = await db.query.orders.findFirst({
        where: eq(orders.id, input.orderId),
      });
      if (!order) throw new Error("Order tidak ditemukan");

      await db
        .update(orders)
        .set({
          status: input.newStatus,
          packedAt: input.newStatus === "packed" ? new Date() : order.packedAt,
          shippedAt: input.newStatus === "shipped" ? new Date() : order.shippedAt,
          deliveredAt: input.newStatus === "delivered" ? new Date() : order.deliveredAt,
          completedAt: input.newStatus === "completed" ? new Date() : order.completedAt,
          cancelledAt: input.newStatus === "cancelled" ? new Date() : order.cancelledAt,
        })
        .where(eq(orders.id, input.orderId));

      await db.insert(orderStatusHistories).values({
        orderId: input.orderId,
        previousStatus: order.status,
        newStatus: input.newStatus,
        note: input.note ?? null,
        changedByUserId: ctx.user.id,
      });

      return { success: true };
    }),

  addTrackingNumber: sellerProcedure
    .input(z.object({
      orderId: z.string().uuid(),
      trackingNumber: z.string().min(5),
      courier: z.enum(["jne", "jnt", "sicepat", "anteraja", "pos", "tiki", "ninja", "other"]),
    }))
    .mutation(async ({ input }) => {
      await db
        .update(orders)
        .set({
          trackingNumber: input.trackingNumber,
          shippingCourier: input.courier,
          status: "shipped",
        })
        .where(eq(orders.id, input.orderId));

      await db.insert(shippingTrackings).values({
        orderId: input.orderId,
        trackingNumber: input.trackingNumber,
        courier: input.courier,
      });

      return { success: true };
    }),

  getSellerOrders: sellerProcedure
    .input(z.object({
      status: z.enum(ORDER_STATUS).optional(),
      page: z.number().default(1),
      limit: z.number().max(50).default(20),
    }))
    .query(async ({ input, ctx }) => {
      const sellerProfile = await db.query.sellerProfiles.findFirst({
        where: eq(sellerProfiles.userId, ctx.user.id),
      });
      if (!sellerProfile) throw new Error("Profil penjual tidak ditemukan");

      const offset = (input.page - 1) * input.limit;
      const conditions = [eq(orders.sellerId, sellerProfile.id)];
      if (input.status) conditions.push(eq(orders.status, input.status));

      return db.query.orders.findMany({
        where: and(...conditions),
        orderBy: desc(orders.createdAt),
        limit: input.limit,
        offset,
        with: {
          items: true,
          user: true,
          payment: true,
        },
      });
    }),
});
```

```typescript
// src/server/routers/dashboard.router.ts
import { router, sellerProcedure } from "@/server/trpc";
import { z } from "zod";
import { db } from "@/lib/db";
import { sellerDailySales, orders, productVariants, sellerProfiles } from "@/lib/db/schema";
import { eq, and, gte, lte, lt, desc, sql } from "drizzle-orm";

export const dashboardRouter = router({
  getSalesStats: sellerProcedure.query(async ({ ctx }) => {
    const sellerProfile = await db.query.sellerProfiles.findFirst({
      where: eq(sellerProfiles.userId, ctx.user.id),
    });
    if (!sellerProfile) throw new Error("Profil penjual tidak ditemukan");

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [todayStats, pendingOrders] = await Promise.all([
      db.query.sellerDailySales.findFirst({
        where: and(
          eq(sellerDailySales.sellerId, sellerProfile.id),
          eq(sellerDailySales.saleDate, today.toISOString().split("T")[0])
        ),
      }),
      db.select({ count: sql<number>`count(*)` })
        .from(orders)
        .where(and(
          eq(orders.sellerId, sellerProfile.id),
          eq(orders.status, "payment_confirmed")
        )),
    ]);

    return {
      todayRevenue: todayStats?.totalRevenueIdr ?? 0,
      todayOrders: todayStats?.totalOrders ?? 0,
      pendingOrders: Number(pendingOrders[0]?.count ?? 0),
    };
  }),

  getDailySalesChart: sellerProcedure
    .input(z.object({ days: z.number().max(30).default(7) }))
    .query(async ({ input, ctx }) => {
      const sellerProfile = await db.query.sellerProfiles.findFirst({
        where: eq(sellerProfiles.userId, ctx.user.id),
      });
      if (!sellerProfile) throw new Error("Profil penjual tidak ditemukan");

      const since = new Date();
      since.setDate(since.getDate() - input.days);

      return db.query.sellerDailySales.findMany({
        where: and(
          eq(sellerDailySales.sellerId, sellerProfile.id),
          gte(sellerDailySales.saleDate, since.toISOString().split("T")[0])
        ),
        orderBy: desc(sellerDailySales.saleDate),
      });
    }),

  getLowStockAlerts: sellerProcedure
    .input(z.object({ threshold: z.number().default(5) }))
    .query(async ({ input, ctx }) => {
      const sellerProfile = await db.query.sellerProfiles.findFirst({
        where: eq(sellerProfiles.userId, ctx.user.id),
      });
      if (!sellerProfile) throw new Error("Profil penjual tidak ditemukan");

      return db.query.productVariants.findMany({
        where: and(
          lt(productVariants.stock, input.threshold),
          eq(productVariants.isActive, true)
        ),
        with: { product: { where: eq(products.sellerId, sellerProfile.id) } },
        limit: 20,
      });
    }),
});
```

```typescript
// src/server/routers/address.router.ts
import { router, protectedProcedure } from "@/server/trpc";
import { z } from "zod";
import { db } from "@/lib/db";
import { userAddresses } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";

const AddressSchema = z.object({
  label: z.enum(["Rumah", "Kantor", "Kos", "Lainnya"]).default("Rumah"),
  recipientName: z.string().min(2),
  phone: z.string().min(9),
  addressLine: z.string().min(10),
  kelurahan: z.string().optional(),
  kecamatan: z.string().optional(),
  city: z.string().min(2),
  province: z.string().min(2),
  postalCode: z.string().length(5),
  rajaongkirCityId: z.number().optional(),
  isDefault: z.boolean().default(false),
});

export const addressRouter = router({
  getAddresses: protectedProcedure.query(async ({ ctx }) => {
    return db.query.userAddresses.findMany({
      where: eq(userAddresses.userId, ctx.user.id),
      orderBy: (addr, { desc }) => [desc(addr.isDefault), desc(addr.createdAt)],
    });
  }),

  createAddress: protectedProcedure
    .input(AddressSchema)
    .mutation(async ({ input, ctx }) => {
      if (input.isDefault) {
        await db
          .update(userAddresses)
          .set({ isDefault: false })
          .where(eq(userAddresses.userId, ctx.user.id));
      }

      const result = await db.insert(userAddresses).values({
        ...input,
        userId: ctx.user.id,
      }).returning();

      return result[0];
    }),

  updateAddress: protectedProcedure
    .input(z.object({ id: z.string().uuid() }).merge(AddressSchema.partial()))
    .mutation(async ({ input, ctx }) => {
      const { id, ...updates } = input;

      if (updates.isDefault) {
        await db
          .update(userAddresses)
          .set({ isDefault: false })
          .where(eq(userAddresses.userId, ctx.user.id));
      }

      const result = await db
        .update(userAddresses)
        .set(updates)
        .where(and(eq(userAddresses.id, id), eq(userAddresses.userId, ctx.user.id)))
        .returning();

      return result[0];
    }),

  deleteAddress: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ input, ctx }) => {
      await db
        .delete(userAddresses)
        .where(and(eq(userAddresses.id, input.id), eq(userAddresses.userId, ctx.user.id)));
      return { success: true };
    }),

  setDefault: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ input, ctx }) => {
      await db
        .update(userAddresses)
        .set({ isDefault: false })
        .where(eq(userAddresses.userId, ctx.user.id));

      await db
        .update(userAddresses)
        .set({ isDefault: true })
        .where(and(eq(userAddresses.id, input.id), eq(userAddresses.userId, ctx.user.id)));

      return { success: true };
    }),
});
```

```typescript
// src/server/routers/upload.router.ts
import { router, protectedProcedure } from "@/server/trpc";
import { z } from "zod";
import { generatePresignedUrl } from "@/lib/r2";
import { nanoid } from "nanoid";

export const uploadRouter = router({
  getPresignedUrl: protectedProcedure
    .input(z.object({
      filename: z.string(),
      mimeType: z.string().regex(/^image\/(jpeg|png|webp|gif)$/),
      entityType: z.enum(["product_image", "avatar", "banner", "review_image", "brand_logo", "brand_banner"]),
    }))
    .mutation(async ({ input, ctx }) => {
      const ext = input.filename.split(".").pop();
      const key = `${input.entityType}/${ctx.user.id}/${nanoid(12)}.${ext}`;
      const presignedUrl = await generatePresignedUrl(key, input.mimeType);

      return {
        presignedUrl,
        key,
        publicUrl: `${process.env.NEXT_PUBLIC_R2_PUBLIC_URL}/${key}`,
      };
    }),
});
```

```typescript
// src/server/routers/banner.router.ts
import { router, publicProcedure, adminProcedure } from "@/server/trpc";
import { z } from "zod";
import { db } from "@/lib/db";
import { banners } from "@/lib/db/schema";
import { eq, and, lte, gte, or, isNull } from "drizzle-orm";

export const bannerRouter = router({
  getActiveBanners: publicProcedure
    .input(z.object({
      position: z.enum(["hero", "mid_banner", "side_banner", "popup"]).default("hero"),
    }))
    .query(async ({ input }) => {
      const now = new Date();
      return db.query.banners.findMany({
        where: and(
          eq(banners.isActive, true),
          eq(banners.position, input.position),
          or(isNull(banners.startsAt), lte(banners.startsAt, now)),
          or(isNull(banners.endsAt), gte(banners.endsAt, now))
        ),
        orderBy: (b, { asc }) => [asc(b.displayOrder)],
      });
    }),

  createBanner: adminProcedure
    .input(z.object({
      title: z.string().min(2),
      subtitle: z.string().optional(),
      imageUrl: z.string().url(),
      imageMobileUrl: z.string().url().optional(),
      linkUrl: z.string().optional(),
      linkType: z.enum(["external", "product", "category", "none"]).default("none"),
      position: z.enum(["hero", "mid_banner", "side_banner", "popup"]).default("hero"),
      displayOrder: z.number().default(0),
      startsAt: z.date().optional(),
      endsAt: z.date().optional(),
    }))
    .mutation(async ({ input }) => {
      const result = await db.insert(banners).values(input).returning();
      return result[0];
    }),

  updateBanner: adminProcedure
    .input(z.object({ id: z.string().uuid(), isActive: z.boolean().optional(), displayOrder: z.number().optional() }))
    .mutation(async ({ input }) => {
      const { id, ...updates } = input;
      const result = await db.update(banners).set(updates).where(eq(banners.id, id)).returning();
      return result[0];
    }),

  deleteBanner: adminProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ input }) => {
      await db.delete(banners).where(eq(banners.id, input.id));
      return { success: true };
    }),
});
```

```typescript
// src/server/routers/_app.ts
import { router } from "@/server/trpc";
import { authRouter } from "./auth.router";
import { productRouter } from "./product.router";
import { cartRouter } from "./cart.router";
import { checkoutRouter } from "./checkout.router";
import { orderRouter } from "./order.router";
import { dashboardRouter } from "./dashboard.router";
import { addressRouter } from "./address.router";
import { uploadRouter } from "./upload.router";
import { bannerRouter } from "./banner.router";
import { variantRouter } from "./variant.router";

export const appRouter = router({
  auth: authRouter,
  product: productRouter,
  cart: cartRouter,
  checkout: checkoutRouter,
  order: orderRouter,
  dashboard: dashboardRouter,
  address: addressRouter,
  upload: uploadRouter,
  banner: bannerRouter,
  variant: variantRouter,
});

export type AppRouter = typeof appRouter;
```

---

## 6. Frontend Component Tree

### Halaman: Homepage (`/` dan `/dashboard`)

```
src/app/page.tsx (atau (storefront)/page.tsx)
  props: { banners: Banner[], featuredProducts: Product[], categories: Category[] }
  |
  +-- src/components/shared/navbar.tsx (Navbar)
  |     data: cartItemCount, session.user
  |
  +-- src/components/domain/homepage/hero-section.tsx (HeroSection)
  |     data: banners[] untuk carousel
  |     |
  |     +-- src/components/domain/homepage/banner-carousel.tsx (BannerCarousel)
  |           data: banners[]: { imageUrl, imageMobileUrl, title, linkUrl }
  |
  +-- src/components/domain/homepage/featured-products.tsx (FeaturedProducts)
  |     data: products[]: { id, name, basePriceIdr, salePriceIdr, primaryImage, slug }
  |     |
  |     +-- src/components/domain/catalog/product-card.tsx (ProductCard) x N
  |           data: product { id, name, basePriceIdr, salePriceIdr, isOnSale, primaryImage, slug }
  |
  +-- src/components/shared/whatsapp-button.tsx (WhatsAppButton)
  |     data: seller.waLink
  |
  +-- src/components/shared/footer.tsx (Footer)
```

### Halaman: Katalog (`/katalog`)

```
src/app/(storefront)/katalog/page.tsx
  props: { initialProducts: Product[], initialFilters: FilterParams }
  server-side: filter params dari URL searchParams
  |
  +-- Navbar
  |
  +-- src/components/domain/catalog/filter-sidebar.tsx (FilterSidebar)
  |     data: categories[], priceRange { min, max }, availableSizes: string[]
  |     state: selectedFilters (URL-synced)
  |
  +-- src/components/domain/catalog/sort-dropdown.tsx (SortDropdown)
  |     data: sortOptions list
  |     state: currentSort (URL-synced)
  |
  +-- src/components/domain/catalog/product-grid.tsx (ProductGrid)
  |     data: products[], isLoading: boolean
  |     |
  |     +-- ProductCard x N
  |     +-- src/components/ui/skeleton.tsx (ProductCardSkeleton) saat loading
  |
  +-- src/components/shared/pagination.tsx (Pagination)
  |     data: total, page, limit
  |
  +-- Footer
```

### Halaman: Detail Produk (`/katalog/[slug]`)

```
src/app/(storefront)/katalog/[slug]/page.tsx
  props: { product: ProductWithVariants }
  |
  +-- Navbar
  |
  +-- src/components/domain/product/photo-carousel.tsx (PhotoCarousel)
  |     data: images[]: { imageUrl, altText, displayOrder }
  |
  +-- ProductInfoSection (inline di page)
  |     data: product { name, basePriceIdr, salePriceIdr, isOnSale, description, material, averageRating, ratingCount }
  |
  +-- src/components/domain/product/variant-selector.tsx (VariantSelector)
  |     data: variants[]: { id, size, color, colorHex, stock, isActive }
  |     state: selectedVariantId
  |
  +-- src/components/domain/product/add-to-cart-button.tsx (AddToCartButton)
  |     data: selectedVariant, productId
  |     state: quantity, isAdding
  |
  +-- WhatsAppButton (data: seller.waLink)
  |
  +-- Footer
```

### Halaman: Cart (`/cart`)

```
src/app/(storefront)/cart/page.tsx
  props: {} (data dari Zustand + TanStack Query)
  |
  +-- Navbar
  |
  +-- src/components/domain/cart/cart-item-row.tsx (CartItemRow) x N
  |     data: cartItem { product, variant, quantity, priceIdr }
  |     state: quantity (editable)
  |
  +-- OrderSummaryCard (inline)
  |     data: subtotal, shippingEstimate
  |
  +-- src/components/ui/button.tsx sebagai CTA checkout
  |
  +-- Footer
```

### Halaman: Checkout Multi-step (`/checkout`, `/checkout/pengiriman`, `/checkout/pembayaran`)

```
src/app/(storefront)/checkout/page.tsx
  |
  +-- src/components/ui/progress.tsx (CheckoutProgressBar)
  |     data: currentStep (1/2/3)
  |
  +-- src/components/domain/checkout/address-form.tsx (AddressForm) [step 1]
  |     data: userAddresses[], selectedAddressId
  |
  src/app/(storefront)/checkout/pengiriman/page.tsx
  |
  +-- src/components/domain/checkout/shipping-options.tsx (ShippingOptions) [step 2]
  |     data: availableCouriers[], ongkirRates[] dari RajaOngkir
  |     state: selectedCourier, selectedService
  |
  src/app/(storefront)/checkout/pembayaran/page.tsx
  |
  +-- src/components/domain/checkout/payment-summary.tsx (PaymentSummary) [step 3]
  |     data: orderSummary { items, subtotal, shipping, total }
  |     action: triggerMidtransSnap()
```

### Halaman: Dashboard Admin (`/dashboard`)

```
src/app/(dashboard)/dashboard/page.tsx
  props: { salesStats, dailyChart, lowStockAlerts, recentOrders }
  |
  +-- src/components/shared/dashboard-sidebar.tsx (DashboardSidebar)
  |     data: navItems[], activePath
  |
  +-- src/components/domain/dashboard/stats-cards.tsx (StatsCards)
  |     data: { todayRevenue, todayOrders, pendingOrders }
  |
  +-- src/components/domain/dashboard/sales-chart.tsx (SalesChart)
  |     data: dailySales[]: { saleDate, totalRevenueIdr, totalOrders }
  |
  +-- src/components/domain/dashboard/order-table.tsx (OrderTable)
  |     data: recentOrders[]
  |     deps: TanStack Table
  |
  +-- src/components/domain/dashboard/low-stock-alert.tsx (LowStockAlert)
  |     data: variants[] dengan stock < 5
```

### Halaman: Daftar Order Pembeli (`/pesanan`)

```
src/app/(storefront)/pesanan/page.tsx
  |
  +-- Navbar
  |
  +-- src/components/domain/order/order-card.tsx (OrderCard) x N
  |     data: order { orderNumber, status, totalIdr, createdAt, firstItem }
  |     |
  |     +-- src/components/shared/order-status-badge.tsx (OrderStatusBadge)
  |           data: status string
  |
  +-- Pagination
  +-- Footer
```

### Halaman: Detail Order Pembeli (`/pesanan/[orderId]`)

```
src/app/(storefront)/pesanan/[orderId]/page.tsx
  |
  +-- Navbar
  |
  +-- OrderHeader (inline): orderNumber, status, createdAt
  +-- OrderStatusBadge
  |
  +-- src/components/domain/order/tracking-timeline.tsx (TrackingTimeline)
  |     data: statusHistories[], shippingTracking
  |
  +-- OrderItemsSection (inline): items[], subtotal, shipping, total
  |
  +-- ShippingAddressCard (inline): shippingAddress jsonb
  |
  +-- Footer
```

---

## 7. User Flow Diagrams

### Flow 1: Onboarding dan Pembelian Pertama

```mermaid
flowchart TD
  A[Buka Homepage /] --> B{Sudah punya akun?}
  B -->|Ya| C[Klik Masuk]
  B -->|Tidak| D[Klik Daftar]
  C --> E[Form Login: email atau nomor HP]
  D --> F[Form Daftar: nama, email atau HP, password]
  F --> G[Kirim OTP via WhatsApp ke nomor HP]
  G --> H{OTP valid?}
  H -->|Ya| I[Akun dibuat, login otomatis]
  H -->|Tidak| J[Tampilkan pesan kesalahan]
  J --> G
  E --> K{Kredensial valid?}
  K -->|Ya| I
  K -->|Tidak| L[Tampilkan pesan kesalahan]
  L --> E
  I --> M[Homepage: banner + produk unggulan]
  M --> N[Klik produk dari grid]
  N --> O[Halaman Detail Produk /katalog/slug]
  O --> P[Pilih ukuran dan warna]
  P --> Q{Stok tersedia?}
  Q -->|Tidak| R[Tampilkan tanda stok habis]
  Q -->|Ya| S[Klik Tambah ke Keranjang]
  S --> T[Cart Drawer muncul dari kanan]
  T --> U[Klik Lanjut Checkout]
  U --> V[Pilih atau tambah alamat pengiriman]
  V --> W[Pilih kurir dan layanan pengiriman]
  W --> X[Ringkasan pembayaran]
  X --> Y[Klik Bayar Sekarang]
  Y --> Z[Midtrans Snap popup muncul]
  Z --> AA{Pembayaran berhasil?}
  AA -->|Ya| AB[Halaman sukses: nomor order]
  AA -->|Tidak| AC[Snap tutup, ulangi atau ganti metode]
  AB --> AD[Notifikasi WhatsApp dikirim ke pembeli]
```

### Flow 2: Browse dan Filter Produk

```mermaid
flowchart TD
  A[Homepage] --> B[Klik Katalog atau Cari]
  B --> C[Halaman Katalog /katalog]
  C --> D{Filter aktif?}
  D -->|Tidak| E[Tampilkan semua produk aktif]
  D -->|Ya| F[Terapkan filter dari URL params]
  F --> G[Filter kategori: Sendal atau Sepatu]
  G --> H[Geser slider harga min-maks]
  H --> I[Centang ukuran: 36 sampai 45]
  I --> J[Pilih urutan: terbaru, termurah, terlaris]
  J --> K[Hasil produk diperbarui tanpa reload]
  K --> L{Ada hasil?}
  L -->|Ya| M[Tampilkan grid produk dengan pagination]
  L -->|Tidak| N[Empty state dengan tombol reset filter]
  N --> O[Klik Reset Filter]
  O --> C
  M --> P[Klik kartu produk]
  P --> Q[Halaman Detail Produk]
```

### Flow 3: Pemulihan Password

```mermaid
flowchart TD
  A[Halaman Masuk /masuk] --> B[Klik Lupa Password]
  B --> C[Form input email atau nomor HP]
  C --> D{Akun ditemukan?}
  D -->|Tidak| E[Tampilkan pesan akun tidak terdaftar]
  E --> C
  D -->|Ya| F{Metode reset?}
  F -->|Nomor HP| G[Kirim OTP via WhatsApp]
  F -->|Email| H[Kirim link reset via Resend]
  G --> I[Form input OTP 6 digit]
  H --> J[User buka email, klik link]
  I --> K{OTP valid dan belum kadaluarsa?}
  J --> L{Link valid?}
  K -->|Tidak| M[Pesan OTP salah, kirim ulang]
  M --> G
  K -->|Ya| N[Form password baru]
  L -->|Tidak| O[Pesan link kadaluarsa]
  O --> C
  L -->|Ya| N
  N --> P{Password memenuhi syarat?}
  P -->|Tidak| Q[Tampilkan validasi password]
  Q --> N
  P -->|Ya| R[Simpan password baru]
  R --> S[Redirect ke halaman masuk]
  S --> T[Tampilkan pesan password berhasil diubah]
```

### Flow 4: Penjual Mengelola Order

```mermaid
flowchart TD
  A[Login sebagai Penjual/Admin] --> B[Dashboard /dashboard]
  B --> C[Lihat notifikasi order baru]
  C --> D[Buka halaman Pesanan /dashboard/pesanan]
  D --> E[Filter status: payment_confirmed]
  E --> F[Pilih order]
  F --> G[Halaman Detail Order /dashboard/pesanan/orderId]
  G --> H[Klik Proses Pesanan]
  H --> I[Status berubah ke processing]
  I --> J[Kemas barang]
  J --> K[Klik Tandai Dikemas]
  K --> L[Status berubah ke packed]
  L --> M[Input nomor resi dan pilih kurir]
  M --> N[Klik Kirim]
  N --> O[Status berubah ke shipped]
  O --> P[Notifikasi WhatsApp dikirim ke pembeli]
  P --> Q[Worker polling RajaOngkir setiap 2 jam]
  Q --> R{Paket terdelivery?}
  R -->|Ya| S[Status berubah ke delivered]
  R -->|Tidak| Q
  S --> T[Notifikasi delivered ke pembeli]
  T --> U[Auto-complete setelah 3 hari]
```

---

## 8. Page List & Routing

| Route | Nama Halaman | Auth Wajib | Role | Deskripsi |
|---|---|---|---|---|
| `/` | Homepage | Tidak | Semua | Landing page publik: banner carousel hero + produk unggulan |
| `/katalog` | ProductListing | Tidak | Semua | Grid katalog produk dengan filter kategori, harga, ukuran, sort |
| `/katalog/[slug]` | ProductDetail | Tidak | Semua | Detail produk: foto carousel, pilih varian, tambah ke keranjang |
| `/cart` | Cart | Tidak | Semua | Isi keranjang belanja (guest diperbolehkan, sync saat login) |
| `/checkout` | CheckoutAddress | Ya | buyer | Checkout step 1: pilih atau tambah alamat pengiriman |
| `/checkout/pengiriman` | CheckoutShipping | Ya | buyer | Checkout step 2: pilih kurir dan lihat ongkir realtime |
| `/checkout/pembayaran` | CheckoutPayment | Ya | buyer | Checkout step 3: ringkasan + trigger Midtrans Snap |
| `/pesanan` | OrderHistory | Ya | buyer | Daftar riwayat pesanan pembeli dengan filter status |
| `/pesanan/[orderId]` | OrderDetail | Ya | buyer | Detail pesanan + tracking timeline realtime |
| `/akun` | UserProfile | Ya | buyer | Profil pembeli: nama, email, nomor HP |
| `/akun/alamat` | AddressManagement | Ya | buyer | Kelola alamat pengiriman tersimpan |
| `/masuk` | Login | Tidak | - | Form login email atau nomor HP |
| `/daftar` | Signup | Tidak | - | Form daftar akun baru |
| `/verifikasi` | OtpVerification | Tidak | - | Input OTP WhatsApp setelah daftar |
| `/lupa-password` | ForgotPassword | Tidak | - | Reset password via email atau WhatsApp |
| `/dashboard` | AdminOverview | Ya | seller, admin | Overview: revenue hari ini, order baru, grafik 7 hari |
| `/dashboard/produk` | AdminProducts | Ya | seller, admin | Daftar produk + toggle aktif/nonaktif + search |
| `/dashboard/produk/tambah` | AddProduct | Ya | seller, admin | Form tambah produk baru dengan upload foto dan varian |
| `/dashboard/produk/[productId]/edit` | EditProduct | Ya | seller, admin | Edit produk + kelola varian ukuran/warna dan stok |
| `/dashboard/pesanan` | AdminOrders | Ya | seller, admin | Order management: filter status, tabel, bulk actions |
| `/dashboard/pesanan/[orderId]` | AdminOrderDetail | Ya | seller, admin | Detail order: info pembeli, update status, input resi |
| `/dashboard/inventaris` | AdminInventory | Ya | seller, admin | Stok per SKU/varian dengan alert stok kurang dari 5 |
| `/dashboard/pengaturan` | AdminSettings | Ya | seller, admin | Profil toko, info bank, whatsapp number |

---

## 9. Authentication & Authorization

### Auth Flow

```mermaid
flowchart TD
  A[User mengakses halaman] --> B{Route memerlukan auth?}
  B -->|Tidak| C[Tampilkan halaman]
  B -->|Ya| D{Ada session cookie valid?}
  D -->|Tidak| E[Redirect ke /masuk dengan callbackUrl]
  D -->|Ya| F{Session belum kadaluarsa?}
  F -->|Tidak| G[Hapus session, redirect ke /masuk]
  F -->|Ya| H{Role memenuhi syarat?}
  H -->|Tidak| I[Redirect ke 403 atau homepage]
  H -->|Ya| J[Tampilkan halaman dengan user context]

  E --> K[Form Login]
  K --> L{Metode login?}
  L -->|Email + Password| M[Verify via Better-auth]
  L -->|Nomor HP + OTP| N[Kirim OTP via Fonnte WhatsApp]
  N --> O[Input OTP]
  O --> P{OTP valid?}
  P -->|Tidak| Q[Tampilkan error, coba lagi]
  Q --> O
  P -->|Ya| R[Buat session, set cookie HttpOnly]
  M --> S{Kredensial valid?}
  S -->|Tidak| T[Tampilkan error]
  T --> K
  S -->|Ya| R
  R --> U[Redirect ke callbackUrl atau homepage sesuai role]
  U --> V{Role user?}
  V -->|buyer| W[Redirect ke /]
  V -->|seller atau admin| X[Redirect ke /dashboard]
```

### Role Permission Matrix

| Aksi | buyer | seller | admin |
|---|---|---|---|
| Lihat katalog produk | Ya | Ya | Ya |
| Lihat detail produk | Ya | Ya | Ya |
| Tambah item ke keranjang | Ya | Ya | Ya |
| Checkout dan buat order | Ya | Ya | Ya |
| Lihat pesanan sendiri | Ya | Ya | Ya |
| Kelola produk | Tidak | Ya (milik sendiri) | Ya (semua) |
| Kelola varian dan stok | Tidak | Ya (milik sendiri) | Ya (semua) |
| Update status order | Tidak | Ya (order ke seller ini) | Ya (semua) |
| Input nomor resi | Tidak | Ya (order ke seller ini) | Ya (semua) |
| Akses dashboard admin | Tidak | Ya | Ya |
| Lihat laporan penjualan | Tidak | Ya (data sendiri) | Ya (semua) |
| Kelola banner | Tidak | Tidak | Ya |
| Kelola kategori | Tidak | Tidak | Ya |
| Kelola kupon | Tidak | Ya (kupon sendiri) | Ya |
| Akses audit log | Tidak | Tidak | Ya |

---

## 10. Third-Party Integration

### Midtrans Snap

**Tujuan:** Payment gateway utama untuk checkout. Mendukung QRIS, GoPay, OVO, DANA, VA semua bank lokal, dan COD.
**API:** `https://api.midtrans.com/v2/` (production), `https://api.sandbox.midtrans.com/v2/` (sandbox)
**Cara kerja:** Server membuat Snap Token via `POST /v2/snap/transactions`, client membuka popup via `window.snap.pay(token)`.
**Webhook:** `POST /api/webhooks/midtrans` untuk update status pembayaran.

| Env Var | Nilai |
|---|---|
| `MIDTRANS_SERVER_KEY` | Server key dari Midtrans Dashboard |
| `MIDTRANS_CLIENT_KEY` | Client key (public) |
| `NEXT_PUBLIC_MIDTRANS_CLIENT_KEY` | Sama dengan client key, diekspos ke browser |
| `MIDTRANS_IS_PRODUCTION` | `false` untuk sandbox, `true` untuk production |

### Fonnte WhatsApp API

**Tujuan:** Kirim OTP WhatsApp saat daftar/login, dan notifikasi status pesanan ke pembeli.
**API:** `https://api.fonnte.com/send`
**Header:** `Authorization: <FONNTE_TOKEN>`

| Env Var | Nilai |
|---|---|
| `FONNTE_TOKEN` | API token dari dashboard fonnte.com |
| `FONNTE_DEVICE_NUMBER` | Nomor WA Business yang terdaftar di Fonnte |

### Resend Email

**Tujuan:** Kirim email konfirmasi order, invoice, dan reset password.
**API:** `https://api.resend.com/emails`
**Free tier:** 3000 email per bulan.

| Env Var | Nilai |
|---|---|
| `RESEND_API_KEY` | API key dari resend.com |
| `RESEND_FROM_EMAIL` | Alamat pengirim, contoh: `no-reply@domainanda.com` |

### RajaOngkir API

**Tujuan:** Kalkulasi ongkir realtime saat checkout (JNE, JNT, SiCepat, Anteraja), dan tracking resi.
**API:** `https://pro.rajaongkir.com/api/cost` (ongkir), `https://pro.rajaongkir.com/api/waybill` (tracking)
**Tier:** Pro (diperlukan untuk tracking dan lebih banyak kurir).

| Env Var | Nilai |
|---|---|
| `RAJAONGKIR_API_KEY` | API key dari rajaongkir.com |
| `RAJAONGKIR_BASE_URL` | `https://pro.rajaongkir.com/api` |

### Cloudflare R2

**Tujuan:** Penyimpanan foto produk, avatar, banner, dengan free egress.
**API:** AWS SDK v3 compatible, endpoint custom R2.
**Bucket:** `fashion-footwear-assets`

| Env Var | Nilai |
|---|---|
| `R2_ACCESS_KEY_ID` | R2 API token access key |
| `R2_SECRET_ACCESS_KEY` | R2 API token secret key |
| `R2_BUCKET_NAME` | Nama bucket, default: `fashion-footwear-assets` |
| `R2_ENDPOINT` | `https://<account-id>.r2.cloudflarestorage.com` |
| `NEXT_PUBLIC_R2_PUBLIC_URL` | URL public bucket, contoh: `https://assets.domainanda.com` |

### Supabase (Database + Realtime)

**Tujuan:** PostgreSQL host via Supabase dengan Realtime untuk order status update live.
**API:** Supabase JS Client untuk Realtime subscriptions.

| Env Var | Nilai |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string (PgBouncer pooler) |
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL dari Supabase Dashboard |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Anon public key dari Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | Service role key (server-side only) |

### Redis via Railway

**Tujuan:** Queue backend untuk BullMQ worker (notifikasi, tracking update, image resize).

| Env Var | Nilai |
|---|---|
| `REDIS_URL` | Redis connection string dari Railway |

### Sentry

**Tujuan:** Error tracking di production.

| Env Var | Nilai |
|---|---|
| `NEXT_PUBLIC_SENTRY_DSN` | DSN dari Sentry project |
| `SENTRY_AUTH_TOKEN` | Untuk upload source maps di CI |

### PostHog

**Tujuan:** Product analytics: funnel checkout, session recording, feature flags.

| Env Var | Nilai |
|---|---|
| `NEXT_PUBLIC_POSTHOG_KEY` | API key dari PostHog project |
| `NEXT_PUBLIC_POSTHOG_HOST` | `https://app.posthog.com` atau self-hosted |

---

## 11. Environment Variables

```bash
# .env.example
# Salin file ini ke .env.local dan isi semua nilai sebelum menjalankan aplikasi

# ============================================================
# DATABASE (Supabase PostgreSQL)
# ============================================================
DATABASE_URL="postgresql://postgres:[password]@db.[project-ref].supabase.co:5432/postgres?pgbouncer=true"
# Gunakan pooler URL dari Supabase Dashboard > Settings > Database > Connection Pooling

# ============================================================
# AUTH (Better-auth)
# ============================================================
BETTER_AUTH_SECRET="generate-random-32-char-string-here"
# Jalankan: openssl rand -base64 32
BETTER_AUTH_URL="http://localhost:3000"
# Ganti dengan domain production saat deploy

# ============================================================
# PAYMENT GATEWAY (Midtrans)
# ============================================================
MIDTRANS_SERVER_KEY="SB-Mid-server-xxxxxxxxxxxxxxxxxxxxxxxx"
MIDTRANS_CLIENT_KEY="SB-Mid-client-xxxxxxxxxxxxxxxxxxxxxxxx"
NEXT_PUBLIC_MIDTRANS_CLIENT_KEY="SB-Mid-client-xxxxxxxxxxxxxxxxxxxxxxxx"
MIDTRANS_IS_PRODUCTION="false"
# Set true saat live production

# ============================================================
# WHATSAPP NOTIFICATION (Fonnte)
# ============================================================
FONNTE_TOKEN="your-fonnte-api-token-here"
FONNTE_DEVICE_NUMBER="6281234567890"
# Format tanpa + dan tanpa 0 di depan, contoh: 628123456789

# ============================================================
# EMAIL NOTIFICATION (Resend)
# ============================================================
RESEND_API_KEY="re_xxxxxxxxxxxxxxxxxxxxxxxxxxxx"
RESEND_FROM_EMAIL="no-reply@domainanda.com"
# Domain harus sudah diverifikasi di Resend Dashboard

# ============================================================
# SHIPPING (RajaOngkir Pro)
# ============================================================
RAJAONGKIR_API_KEY="your-rajaongkir-api-key-here"
RAJAONGKIR_BASE_URL="https://pro.rajaongkir.com/api"

# ============================================================
# FILE STORAGE (Cloudflare R2)
# ============================================================
R2_ACCESS_KEY_ID="your-r2-access-key-id"
R2_SECRET_ACCESS_KEY="your-r2-secret-access-key"
R2_BUCKET_NAME="fashion-footwear-assets"
R2_ENDPOINT="https://your-account-id.r2.cloudflarestorage.com"
NEXT_PUBLIC_R2_PUBLIC_URL="https://assets.domainanda.com"
# Aktifkan public access di R2 bucket settings, atur custom domain

# ============================================================
# SUPABASE (Realtime + Auth helper)
# ============================================================
NEXT_PUBLIC_SUPABASE_URL="https://your-project-ref.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="your-supabase-anon-key"
SUPABASE_SERVICE_ROLE_KEY="your-supabase-service-role-key"
# JANGAN ekspos SERVICE_ROLE_KEY ke client

# ============================================================
# QUEUE (Redis via Railway)
# ============================================================
REDIS_URL="redis://default:password@redis.railway.internal:6379"
# Ganti dengan URL dari Railway Redis addon

# ============================================================
# MONITORING (Sentry)
# ============================================================
NEXT_PUBLIC_SENTRY_DSN="https://xxxxx@sentry.io/xxxxx"
SENTRY_AUTH_TOKEN="sntrys_xxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
# SENTRY_AUTH_TOKEN hanya diperlukan saat build untuk upload source maps

# ============================================================
# ANALYTICS (PostHog)
# ============================================================
NEXT_PUBLIC_POSTHOG_KEY="phc_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
NEXT_PUBLIC_POSTHOG_HOST="https://app.posthog.com"

# ============================================================
# APP CONFIG
# ============================================================
NEXT_PUBLIC_APP_URL="http://localhost:3000"
# Ganti dengan https://domainanda.com saat production
NODE_ENV="development"
# "production" saat deploy
```

---

## 12. Acceptance Criteria

### AC-AUTH-1: Daftar akun dengan nomor HP dan OTP WhatsApp

**Given** saya berada di halaman `/daftar`
**When** saya mengisi nama lengkap "Budi Santoso", nomor HP "081234567890", dan password yang memenuhi syarat
**And** saya menekan tombol daftar
**Then** sistem mengirim OTP 6 digit ke nomor WhatsApp 081234567890 via Fonnte
**And** saya diarahkan ke halaman `/verifikasi`
**And** record baru muncul di tabel `otp_verifications` dengan `purpose='register'`

### AC-AUTH-2: Login dengan email dan password yang valid

**Given** saya sudah memiliki akun dengan email "budi@test.com"
**When** saya mengisi form di `/masuk` dengan email dan password yang benar
**Then** session cookie di-set dengan durasi 30 hari
**And** saya diarahkan ke `/` jika role buyer, atau `/dashboard` jika role seller/admin
**And** record session muncul di tabel `sessions`

### AC-AUTH-3: OTP kadaluarsa tidak bisa digunakan

**Given** OTP dikirim 11 menit yang lalu (kadaluarsa setelah 10 menit)
**When** saya mencoba submit OTP tersebut di halaman `/verifikasi`
**Then** sistem menampilkan pesan kesalahan "OTP sudah kadaluarsa"
**And** tidak ada session baru yang dibuat

### AC-AUTH-4: Reset password via WhatsApp OTP

**Given** saya berada di halaman `/lupa-password`
**When** saya memasukkan nomor HP yang terdaftar dan menekan kirim
**And** saya menerima OTP WhatsApp dan mengisinya dengan benar
**And** saya memasukkan password baru yang memenuhi syarat
**Then** password akun diperbarui di database
**And** saya diarahkan ke `/masuk` dengan pesan konfirmasi
**And** record di `otp_verifications` ter-update dengan `is_used=true`

### AC-CATALOG-1: Filter produk berdasarkan kategori dan ukuran

**Given** saya berada di halaman `/katalog`
**When** saya memilih kategori "Sendal" dan ukuran "40" dari filter
**Then** hanya produk dengan `category.slug='sendal'` yang memiliki varian ukuran 40 yang aktif ditampilkan
**And** URL diperbarui menjadi `/katalog?kategori=sendal&ukuran=40`
**And** filter tetap aktif jika saya menekan tombol kembali browser

### AC-CATALOG-2: Filter harga dengan slider

**Given** saya berada di halaman `/katalog`
**When** saya menggeser slider harga ke rentang Rp 150.000 hingga Rp 300.000
**Then** hanya produk dengan `base_price_idr` antara 150000 dan 300000 yang ditampilkan
**And** produk di luar rentang tidak muncul di hasil

### AC-CATALOG-3: Pencarian produk dengan full-text search

**Given** saya berada di halaman `/katalog`
**When** saya mengetik "sendal kulit" di kolom cari
**Then** produk dengan `search_vector` yang cocok dengan query tersebut ditampilkan
**And** hasil muncul dalam waktu kurang dari 500ms

### AC-PRODUCT-1: Halaman detail produk menampilkan semua varian

**Given** produk "Sendal Kulit Bandung" memiliki varian ukuran 38, 39, 40 dengan warna Cokelat
**When** saya membuka halaman `/katalog/sendal-kulit-bandung`
**Then** semua varian ukuran 38, 39, 40 ditampilkan sebagai tombol pilih ukuran
**And** varian dengan `stock=0` ditampilkan dengan tanda "Habis" dan tidak bisa dipilih
**And** view_count produk bertambah 1 di database

### AC-PRODUCT-2: Tambah ke keranjang dengan varian terpilih

**Given** saya berada di halaman detail produk dan memilih ukuran 40 warna Cokelat
**When** saya menekan tombol tambah ke keranjang dengan quantity 1
**Then** item muncul di keranjang dengan `variantId` yang sesuai
**And** Cart Drawer terbuka otomatis menampilkan item
**And** record baru muncul di `cart_items` dengan `quantity=1`

### AC-CART-1: Cart tersimpan saat browser ditutup dan dibuka kembali

**Given** saya menambahkan produk ke keranjang tanpa login
**When** saya menutup browser dan membuka kembali halaman `/`
**Then** item keranjang masih ada (dari localStorage + session token)
**And** quantity dan harga tetap sama

### AC-CART-2: Cart guest di-merge saat login

**Given** saya menambahkan 2 produk ke keranjang sebagai guest (tanpa login)
**When** saya login dengan akun yang sudah ada
**Then** 2 item tersebut di-merge ke cart akun saya
**And** cart guest dihapus dari database
**And** total item di navbar memperlihatkan jumlah yang benar

### AC-CHECKOUT-1: Kalkulasi ongkir realtime dari RajaOngkir

**Given** saya berada di langkah checkout pengiriman dengan alamat tujuan kota Bandung
**When** saya memilih kurir JNE
**Then** daftar layanan JNE (REG, YES, OKE) beserta harga dan estimasi ditampilkan
**And** harga ongkir dihitung berdasarkan berat total produk di keranjang
**And** kalkulasi selesai dalam waktu kurang dari 3 detik

### AC-CHECKOUT-2: Midtrans Snap terbuka dan order dibuat

**Given** saya sudah memilih alamat dan kurir di checkout
**When** saya menekan tombol bayar di langkah pembayaran
**Then** Snap Token dibuat via Midtrans API
**And** popup Midtrans Snap terbuka di halaman yang sama (tanpa redirect)
**And** record order dengan `status='pending_payment'` dibuat di database
**And** cart dikosongkan setelah order berhasil dibuat

### AC-CHECKOUT-3: Pembayaran sukses memperbarui status order

**Given** order dengan status `pending_payment` sudah dibuat
**When** Midtrans mengirim webhook `settlement` ke `/api/webhooks/midtrans`
**Then** status order diperbarui menjadi `payment_confirmed` di database
**And** record di tabel `payments` diperbarui dengan `status='settlement'` dan `paid_at=now()`
**And** notifikasi WhatsApp dikirim ke pembeli dalam 5 menit

### AC-ORDER-1: Pembeli dapat melihat status pesanan realtime

**Given** saya memiliki pesanan dengan order number `ORD-20241201-ABCD1234`
**When** saya membuka halaman `/pesanan/[orderId]`
**Then** status pesanan ditampilkan sesuai data terkini di database
**And** jika penjual mengubah status, halaman memperbarui status tanpa perlu reload (via Supabase Realtime)
**And** tracking timeline menampilkan semua riwayat perubahan status

### AC-DASHBOARD-1: Penjual melihat ringkasan penjualan hari ini

**Given** saya login sebagai penjual di `/dashboard`
**When** halaman dashboard dimuat
**Then** ditampilkan total revenue hari ini, jumlah order, dan order pending konfirmasi
**And** grafik penjualan 7 hari terakhir ter-render dengan data dari `seller_daily_sales`
**And** alert stok habis (kurang dari 5) ditampilkan jika ada varian yang memenuhi kondisi tersebut

### AC-DASHBOARD-2: Penjual mengubah status order dan input resi

**Given** saya berada di halaman `/dashboard/pesanan/[orderId]` dengan order status `payment_confirmed`
**When** saya menekan tombol "Proses" kemudian "Tandai Dikemas" kemudian memasukkan nomor resi JNE dan menekan "Kirim"
**Then** status order diperbarui ke `packed`, kemudian `shipped` secara berurutan di database
**And** nomor resi tersimpan di kolom `tracking_number` dan di tabel `shipping_trackings`
**And** notifikasi WhatsApp dikirim ke pembeli dengan nomor resi

### AC-DASHBOARD-3: Upload foto produk via R2 presigned URL

**Given** saya berada di halaman `/dashboard/produk/tambah`
**When** saya drag-and-drop file gambar JPEG kurang dari 5MB ke area upload
**Then** sistem meminta presigned URL ke `/api/upload`
**And** gambar di-upload langsung ke Cloudflare R2 dari browser (bukan via server)
**And** URL gambar tersimpan di tabel `product_images` setelah produk disimpan
**And** tampilkan preview gambar sebelum form disimpan

### AC-INVENTORY-1: Alert stok menipis ditampilkan di dashboard

**Given** varian produk "Sendal Kulit Cokelat Ukuran 40" memiliki `stock=3`
**When** saya membuka halaman `/dashboard/inventaris`
**Then** varian tersebut muncul di section "Stok Menipis" (threshold kurang dari 5)
**And** ditampilkan: nama produk, SKU, ukuran, warna, dan jumlah stok saat ini
**And** tersedia tombol untuk langsung update stok

### AC-INVENTORY-2: Update stok varian

**Given** saya berada di halaman `/dashboard/inventaris`
**When** saya mengubah stok varian dari 3 menjadi 50 dan menyimpan
**Then** nilai `stock` di tabel `product_variants` diperbarui menjadi 50
**And** `total_stock` di tabel `products` ikut diperbarui (trigger atau query)
**And** varian tidak lagi muncul di section "Stok Menipis"

### AC-PWA-1: Aplikasi bisa diinstal ke home screen Android

**Given** pengguna membuka website di Chrome Android
**When** browser menampilkan prompt "Tambah ke Layar Utama"
**And** pengguna menerima prompt
**Then** ikon aplikasi muncul di home screen dengan nama dan warna brand yang benar
**And** aplikasi terbuka dalam mode fullscreen (tanpa address bar Chrome)

### AC-PWA-2: Katalog produk ter-cache untuk akses offline

**Given** pengguna sudah membuka halaman `/katalog` setidaknya sekali
**When** pengguna kehilangan koneksi internet dan membuka `/katalog` kembali
**Then** service worker menyajikan versi halaman dari cache
**And** gambar produk yang sudah dimuat sebelumnya tetap terlihat

---

## 13. Build & Deployment

### Prerequisites

- Node.js 20.x atau lebih baru
- pnpm 9.x (`npm install -g pnpm`)
- Docker (untuk local Redis, opsional jika pakai Railway)
- Akun Supabase, Vercel, Railway, Cloudflare, Midtrans, Fonnte, Resend, RajaOngkir

### Setup Lokal

```bash
# 1. Clone repository
git clone https://github.com/your-org/fashion-lokal.git
cd fashion-lokal

# 2. Install dependencies
pnpm install

# 3. Salin env template
cp .env.example .env.local
# Edit .env.local: isi DATABASE_URL, BETTER_AUTH_SECRET, dan variabel lainnya

# 4. Jalankan Redis lokal (untuk BullMQ development)
docker run -d -p 6379:6379 --name redis-local redis:7-alpine

# 5. Push schema ke Supabase PostgreSQL
pnpm db:push

# 6. Jalankan seed data awal (kategori, banner contoh)
pnpm db:seed

# 7. Jalankan dev server
pnpm dev
# Buka http://localhost:3000
```

### Package.json Scripts (wajib ada)

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "typecheck": "tsc --noEmit",
    "lint": "next lint",
    "db:push": "drizzle-kit push",
    "db:generate": "drizzle-kit generate",
    "db:migrate": "drizzle-kit migrate",
    "db:studio": "drizzle-kit studio",
    "db:seed": "tsx src/lib/db/seed.ts",
    "worker:dev": "tsx watch worker/index.ts",
    "worker:build": "tsc -p worker/tsconfig.json",
    "test": "vitest run",
    "test:watch": "vitest"
  }
}
```

### CI/CD Pipeline (GitHub Actions)

```yaml
# .github/workflows/deploy.yml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  quality-check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
        with:
          version: 9
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: pnpm
      - run: pnpm install --frozen-lockfile
      - run: pnpm typecheck
      - run: pnpm lint
      - run: pnpm test

  deploy-web:
    needs: quality-check
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: amondnet/vercel-action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
          vercel-args: --prod

  deploy-worker:
    needs: quality-check
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: railwayapp/railway-github-action@v1
        with:
          railway_token: ${{ secrets.RAILWAY_TOKEN }}
          service: worker
```

### Deploy Vercel (Web App)

```bash
# Install Vercel CLI
pnpm add -g vercel

# Login ke Vercel
vercel login

# Deploy ke production
vercel --prod

# Set environment variables via CLI
vercel env add DATABASE_URL production
vercel env add MIDTRANS_SERVER_KEY production
# ... ulangi untuk semua env vars di §11
```

### Deploy Railway (BullMQ Worker)

```bash
# Install Railway CLI
pnpm add -g railway

# Login ke Railway
railway login

# Buat proyek baru di Railway
railway init

# Deploy worker
railway up --service worker

# Tambahkan Redis addon di Railway Dashboard
# Salin REDIS_URL ke Vercel environment variables
```

### Database Migration Production

```bash
# Generate migration dari schema terbaru
pnpm db:generate

# Review migration files di drizzle/migrations/
# Pastikan tidak ada destructive operation yang tidak disengaja

# Apply migration ke production database
DATABASE_URL="postgresql://..." pnpm db:migrate
```

### Post-deployment Checklist

```bash
# Verifikasi health check
curl https://domainanda.com/api/health
# Expected: {"ok":true}

# Verifikasi tRPC
curl -X GET "https://domainanda.com/api/trpc/product.getProducts?input=%7B%22limit%22%3A1%7D"
# Expected: JSON dengan array products

# Verifikasi Midtrans webhook di Midtrans Dashboard
# Atur Notification URL: https://domainanda.com/api/webhooks/midtrans

# Verifikasi RajaOngkir API key di Rajaongkir Dashboard
```

---

## 14. Visual References

### 14.1 Pola Halaman

**Pola: Hero + Features + CTA**, dengan urutan seksi:

1. **Hero Carousel** (banner promosi + animasi Framer Motion masuk dari bawah), karena pembeli Indonesia familiar dengan carousel promo di Shopee/Tokopedia dan konversi meningkat dengan visual promo yang langsung terlihat.
2. **Kategori Cepat** (grid ikon Sendal dan Sepatu, 2 kolom mobile), karena persona sekunder mobile-first butuh akses filter kategori tanpa scroll jauh.
3. **Produk Unggulan** (grid 2x4 di mobile, 4x2 di desktop), menjawab keberatan "apakah ada produk yang saya suka di sini?"
4. **Keunggulan Brand** (3 poin: produk lokal, ongkir terjangkau, garansi kualitas), menjawab keberatan "mengapa beli di sini dan bukan Shopee?"
5. **CTA Toko** (satu tombol ke katalog lengkap), satu CTA primer per layar.

Setiap seksi menjawab satu keberatan nyata. Tidak ada seksi "testimoni" karena produk baru belum punya data review asli.

### 14.2 Style

**Style: Soft UI Evolution**

Tiga ciri konkret:
- **Radius:** sudut kartu 12-16px, tombol 8-10px. Tidak ada elemen dengan sudut lancip.
- **Bayangan:** satu skala elevasi: kartu produk pakai `shadow-sm`, modal dan drawer pakai `shadow-lg`. Tidak ada glow atau neon.
- **Densitas:** medium-density. Padding kartu produk cukup untuk tap target 44px, tapi tidak terlalu jarang sehingga produk terasa premium bukan kosong.

Jangan dipakai untuk: tampilan data-dense (tabel analitik padat), karena Soft UI terlalu ringan untuk dashboard angka. Di halaman `/dashboard/pesanan` dan `/dashboard/inventaris`, gunakan densitas lebih tinggi.

### 14.3 Palet

Palet dipilih untuk industri fashion lokal Indonesia: hangat, earthy, dan bisa dipakai di foto produk dengan latar beragam tanpa clash.

| Peran | Hex | Catatan |
|---|---|---|
| Primary | `#1A1A2E` | Biru gelap tinta sebagai warna teks utama dan elemen brand |
| On-Primary | `#FFFFFF` | Teks di atas Primary |
| Secondary | `#F5F0E8` | Krem gading sebagai background card dan seksi alternatif |
| Accent/CTA | `#C8832A` | Oranye tembaga untuk tombol checkout, badge promo, CTA utama |
| On-Accent | `#FFFFFF` | Teks di atas Accent/CTA |
| Background | `#FAFAF8` | Off-white hangat sebagai background halaman |
| Foreground | `#1A1A2E` | Sama dengan Primary untuk konsistensi teks |
| Muted | `#6B6860` | Teks sekunder, label, placeholder |
| Border | `#E4DDD1` | Garis pembatas kartu dan input |
| Destructive | `#C0392B` | Error, hapus, batalkan |
| Success | `#27AE60` | Pembayaran sukses, stok tersedia |
| Warning | `#E67E22` | Stok menipis, pesanan pending |

**Cek kontras teks utama (Foreground `#1A1A2E`) terhadap Background (`#FAFAF8`):** rasio 16.2:1, melampaui WCAG AAA (7:1). Aman di mode terang maupun kondisi layar Android mid-range di bawah sinar matahari.

### 14.4 Tipografi

**Heading:** [Plus Jakarta Sans](https://fonts.google.com/specimen/Plus+Jakarta+Sans) (Google Fonts). Dipilih karena mendukung karakter Latin Indonesia dengan baik, terlihat modern tanpa terlalu "startup Silicon Valley", dan sangat terbaca pada ukuran kecil di Android.

**Body:** [Inter](https://fonts.google.com/specimen/Inter) (Google Fonts). Keterbacaan optimal untuk teks produk panjang dan tabel dashboard.

**Skala ukuran yang dipakai:**
- `xs`: 12px (label stok, metadata)
- `sm`: 14px (caption, teks sekunder)
- `base`: 16px (body teks utama, minimum di mobile agar iOS tidak auto-zoom)
- `lg`: 20px (heading seksi kecil, harga produk)
- `xl`: 28px (heading halaman)
- `2xl`: 40px (headline hero section)

Line-height: 1.5 untuk body, 1.2 untuk heading. Panjang baris di desktop dibatasi 65 karakter (`max-w-prose`).

### 14.5 Sumber Komponen

**shadcn/ui (ambil via `pnpm dlx shadcn@latest add <nama>`):**
- `button` - tombol utama, sekunder, ghost
- `card` - kartu produk, kartu stats dashboard
- `dialog` - konfirmasi hapus produk, konfirmasi cancel order
- `sheet` - cart drawer, filter drawer mobile
- `input` - semua form input teks
- `select` - dropdown pilih kategori, kurir
- `badge` - status order, badge diskon, badge stok
- `slider` - price range filter di katalog
- `carousel` - foto produk dan banner hero
- `skeleton` - loading state product grid
- `toast` - notifikasi tambah ke cart, error
- `progress` - checkout progress bar
- `table` - order table di dashboard
- `tabs` - tab filter status order
- `avatar` - avatar user di navbar

**21st.dev (tarik via MCP 21st.dev jika tersedia, atau implementasikan sesuai referensi):**
- [pricing-section](https://21st.dev) - digunakan sebagai referensi layout payment summary di checkout step 3
- [stats-card](https://21st.dev) - stats card revenue dan order di dashboard, 3 kolom dengan ikon dan delta persentase
- [data-table](https://21st.dev) - order management table dengan filter dan sort built-in
- [hero-section](https://21st.dev) - referensi struktur hero dengan animasi scroll entrance

Komponen kustom yang dibangun sendiri (bukan shadcn, bukan 21st.dev):
- `VariantSelector` (pilih ukuran + warna dengan stok indicator)
- `TrackingTimeline` (visual pipeline status pesanan)
- `RupiahInput` (input currency dengan format otomatis)
- `ImageUpload` (drag-drop + preview + presigned URL)
- `OrderStatusBadge` (badge warna per status dengan ikon Lucide)
- `WhatsAppButton` (floating button wa.me deeplink)

### 14.6 Pagar Rasa

1. **IKON:** satu keluarga ikon vektor (lucide-react), stroke seragam, ukuran dari token (16 / 20 / 24). Emoji DILARANG sebagai ikon. Sebabnya teknis, bukan selera: emoji tidak mewarisi currentColor, jadi saat kartu terpilih berbalik jadi gelap emoji tetap jadi stiker terang di atasnya, dan pada 16-20px bentuknya hancur. Tanda tipografi (centang, silang, bintang rating) tetap boleh.

2. **WARNA:** satu aksen yang bekerja per layar, plus warna semantik (sukses, bahaya, peringatan). Gradient ungu-ke-pink di setiap permukaan adalah penanda AI paling kentara. Gradient boleh di SATU elemen fokus saja, dan harus ada alasannya.

3. **EFEK:** jangan tumpuk glow, blur, border menyala, dan bayangan pada satu komponen. Pilih satu bahasa efek, pakai konsisten, dan pakai satu skala elevasi untuk kartu, sheet, dan modal.

4. **STRUKTUR:** pilih pola halaman dari daftar di 14.1 sesuai tipe produk. Jangan pakai urutan bawaan (hero, 3 kartu fitur identik, logo cloud, testimoni, CTA) cuma karena itu default. Tiap seksi harus menjawab satu keberatan nyata calon user produk INI. Satu CTA primer per layar.

5. **COPY:** bahasa manusia. Dilarang "seamless", "unlock the power", "revolutionary", "game-changing", "elevate", "take it to the next level". Angka, rating, dan testimoni HANYA yang benar-benar dimiliki produk. Kalau belum punya user, jangan karang jumlah user.

6. **ISI:** konten Indonesia realistis. Bukan lorem ipsum, bukan "John Doe". Nama, harga rupiah, kota, dan tanggal yang masuk akal.

7. **TIPOGRAFI:** maksimal 2 keluarga font. Skala bertingkat jelas (contoh 12/14/16/20/28/40), body minimal 16px di mobile supaya iOS tidak auto-zoom, line-height 1.5, panjang baris 60-75 karakter di desktop.

8. **KONTRAS:** teks utama minimal 4.5:1 terhadap latarnya, di mode terang MAUPUN gelap. Jangan asumsikan nilai light mode aman dipakai di dark mode. Warna tidak boleh jadi satu-satunya pembawa makna, selalu tambah ikon atau teks.

9. **TARGET SENTUH:** minimal 44x44px untuk semua yang bisa diklik di mobile, jarak antar target minimal 8px, dan fokus keyboard harus kelihatan.

10. **GERAK:** 150-300ms untuk mikro-interaksi, animasikan transform dan opacity saja, dan hormati prefers-reduced-motion.

11. **TANDA HUBUNG:** dilarang em dash (U+2014) dan en dash (U+2013) di seluruh teks yang dibaca user.

Executor bebas bereksplorasi visual selama konsisten dengan arahan di atas.

---

## 15. AI Executor Handoff

### 15.1 CLAUDE.md (project root)

```markdown
# CLAUDE.md

## Project Intent

fashion-lokal adalah platform D2C (Direct-to-Consumer) untuk brand lokal sendal dan sepatu Indonesia.
Penjual adalah pemilik platform itu sendiri. Tidak ada komisi marketplace. Revenue dari penjualan produk sendiri.
Target utama: pembeli mobile-first Indonesia (Android mid-range, 4G intermiten), familiar dengan UX Shopee/Tokopedia.

## Tech Stack (LOCKED, jangan ubah tanpa diskusi)

- **Framework:** Next.js 15, App Router, React Server Components default
- **Styling:** Tailwind CSS v3 + shadcn/ui + Framer Motion
- **State:** Zustand (cart, local) + TanStack Query (server state)
- **Backend:** tRPC 11.x via Next.js API Routes
- **Database:** PostgreSQL 16 via Supabase, ORM: Drizzle 0.36.x
- **Auth:** Better-auth 1.x (email + phone OTP via Fonnte WhatsApp)
- **Payment:** Midtrans Snap (bukan Stripe, wajib untuk Indonesia)
- **Storage:** Cloudflare R2 (bukan S3, karena free egress)
- **Realtime:** Supabase Realtime (bukan Pusher)
- **Queue:** BullMQ + Redis (Railway worker, bukan Vercel cron)
- **PWA:** next-pwa + Workbox

## Coding Conventions

- TypeScript strict mode: true. TIDAK BOLEH ada `any` atau `@ts-ignore`.
- React Server Components adalah default. Tambahkan `"use client"` hanya jika BENAR-BENAR butuh interaktivitas browser.
- Semua import dari `@/` (alias ke `src/`).
- Format Rupiah pakai `formatRupiah()` dari `@/lib/utils`, bukan `Intl.NumberFormat` langsung.
- Semua teks user-facing dalam Bahasa Indonesia.
- Ikon: lucide-react saja. DILARANG emoji sebagai ikon.
- Error handling: gunakan `TRPCError` di server, `toast.error()` di client.
- Tidak ada hardcoded URL. Semua dari `process.env.*` via `@/lib/env.ts`.

## Locked Decisions

- Cart persistence: Zustand persist middleware ke localStorage + backend sync setelah login
- Checkout: 3 halaman terpisah (/checkout, /checkout/pengiriman, /checkout/pembayaran)
- Auth session: 30 hari, HttpOnly cookie
- Foto produk: upload langsung dari browser ke R2 via presigned URL (bukan via Next.js server)
- Notifikasi order: BullMQ job, bukan API call sinkron di request handler
- Order number: auto-generate di PostgreSQL trigger (fn_generate_order_number)
- Tidak ada dark mode di v1. Background #FAFAF8, foreground #1A1A2E.
```

### 15.2 Bootstrap Sequence (jalankan persis urutan ini)

```bash
# Step 1: Install dependencies
pnpm install
# Expected: exit code 0, node_modules terisi

# Step 2: Setup environment
cp .env.example .env.local
# Wajib diisi minimal: DATABASE_URL, BETTER_AUTH_SECRET, NEXT_PUBLIC_MIDTRANS_CLIENT_KEY

# Step 3: Jalankan Redis lokal
docker run -d -p 6379:6379 --name redis-dev redis:7-alpine
# Atau isi REDIS_URL dari Railway jika sudah ada

# Step 4: Push schema ke Supabase
pnpm db:push
# Expected: "23 tables created" atau serupa

# Step 5: Seed data awal (kategori, banner placeholder)
pnpm db:seed
# Expected: "Seeded 2 categories, 1 banner"

# Step 6: Jalankan dev server
pnpm dev
# Expected: http://localhost:3000 returns 200
# Expected: /api/health returns {"ok":true}
```

### 15.3 Verification Gates

**Setelah schema diterapkan (Step 4):**

```bash
psql $DATABASE_URL -c "\dt" | wc -l
# Expected: >= 25 (23 tabel + header + footer psql output)
```

**Setelah API diimplementasikan (selesai §5):**

```bash
curl http://localhost:3000/api/health
# Expected: {"ok":true}

pnpm typecheck
# Expected: 0 errors

curl "http://localhost:3000/api/trpc/product.getFeaturedProducts?input=%7B%22limit%22%3A4%7D"
# Expected: {"result":{"data":[]}} atau array produk
```

**Setelah frontend diimplementasikan (selesai §6 sampai §8):**

```bash
pnpm build
# Expected: "Compiled successfully" atau "Build completed", exit code 0

pnpm typecheck
# Expected: 0 errors
```

### 15.4 Acceptance Smoke Tests

```
SMOKE-1: Health Check
GIVEN clean install dengan DATABASE_URL valid
WHEN GET /api/health
THEN response 200 {"ok":true}

SMOKE-2: tRPC produk publik
GIVEN database sudah di-seed
WHEN GET /api/trpc/product.getFeaturedProducts?input={"limit":4}
THEN response 200 dengan {"result":{"data": array}}
AND tidak ada error 500

SMOKE-3: Daftar akun baru via OTP
GIVEN belum ada akun dengan nomor 081234567890
WHEN POST /api/trpc/auth.sendOtp {"identifier":"081234567890","identifierType":"phone","purpose":"register"}
THEN response 200 {"result":{"data":{"success":true}}}
AND row baru di tabel otp_verifications dengan is_used=false

SMOKE-4: Cart tanpa login (guest)
GIVEN produk dengan variantId valid ada di database
WHEN POST /api/trpc/cart.addItem {"variantId":"<uuid>","quantity":1,"sessionToken":"test-session-abc"}
THEN response 200 {"result":{"data":{"success":true}}}
AND row baru di cart_items

SMOKE-5: Filter katalog produk
GIVEN produk aktif sudah ada di database dengan category slug "sendal"
WHEN GET /api/trpc/product.getProducts?input={"categorySlug":"sendal","limit":10}
THEN response 200 dengan array produk kategori sendal
AND semua produk dalam response memiliki status="active"

SMOKE-6: Presigned URL upload
GIVEN session user aktif (seller atau admin)
WHEN POST /api/trpc/upload.getPresignedUrl {"filename":"test.jpg","mimeType":"image/jpeg","entityType":"product_image"}
THEN response 200 dengan {presignedUrl, key, publicUrl}
AND presignedUrl berformat URL Cloudflare R2

SMOKE-7: Banner publik
GIVEN minimal 1 banner aktif dengan position="hero" di database
WHEN GET /api/trpc/banner.getActiveBanners?input={"position":"hero"}
THEN response 200 dengan array minimal 1 banner

SMOKE-8: Midtrans Snap token (sandbox)
GIVEN order dengan status pending_payment ada di database untuk user yang login
WHEN POST /api/trpc/checkout.createSnapToken {"orderId":"<uuid>"}
THEN response 200 dengan {"result":{"data":{"snapToken":"..."}}}
AND snapToken adalah string non-empty

SMOKE-9: Kalkulasi ongkir RajaOngkir
GIVEN RAJAONGKIR_API_KEY valid dikonfigurasi
WHEN POST /api/trpc/checkout.calculateShipping {"destinationCityId":23,"weightGram":500,"courier":"jne"}
THEN response 200 dengan array rates berisi layanan JNE
AND setiap rate memiliki service, cost, dan etd

SMOKE-10: Dashboard stats penjual
GIVEN session penjual aktif dengan seller_profile tersedia
WHEN GET /api/trpc/dashboard.getSalesStats
THEN response 200 dengan {todayRevenue, todayOrders, pendingOrders}
AND semua nilai adalah angka (number), tidak null
```

### 15.5 Common Pitfalls + Fixes

| Gejala | Penyebab | Solusi |
|---|---|---|
| `pnpm db:push` error "extension uuid-ossp not available" | Supabase free tier butuh ekstensi diaktifkan manual | Buka Supabase Dashboard, Extensions, aktifkan uuid-ossp dan pgcrypto |
| `pnpm db:push` error "column search_vector of type tsvector not supported" | Drizzle ORM belum support generated columns tsvector | Jalankan DDL raw via Supabase SQL Editor untuk kolom generated, lalu push sisanya |
| `pnpm dev` port 3000 sudah dipakai | Proses lain berjalan di port 3000 | `lsof -iTCP:3000 -sTCP:LISTEN` lalu `kill -9 <PID>` |
| TypeScript "Cannot find module @/lib/db" | tsconfig paths belum dimuat di IDE | Restart TS server: Cmd+Shift+P > "TypeScript: Restart TS Server" di VS Code |
| Drizzle "relation does not exist" | Schema belum di-push setelah perubahan | `pnpm db:push` ulang, atau `pnpm db:generate` lalu `pnpm db:migrate` |
| API returns 500 pada semua route | DATABASE_URL salah atau tidak tersedia | Cek format: `postgresql://user:pass@host:5432/db?pgbouncer=true`, test koneksi via `psql $DATABASE_URL` |
| Midtrans Snap tidak terbuka | NEXT_PUBLIC_MIDTRANS_CLIENT_KEY tidak diset | Pastikan env var diawali NEXT_PUBLIC_, restart dev server setelah ubah .env.local |
| Upload gagal dengan 403 | R2 CORS belum dikonfigurasi | Buka R2 Dashboard, tambahkan CORS rule untuk origin http://localhost:3000 |
| OTP WhatsApp tidak terkirim | FONNTE_TOKEN atau FONNTE_DEVICE_NUMBER salah | Cek di fonnte.com Dashboard bahwa device terhubung dan token aktif |
| Better-auth session tidak persisten | BETTER_AUTH_SECRET berubah di antara restart | Pastikan BETTER_AUTH_SECRET tidak diregenerasi setiap restart (set nilai fixed di .env.local) |
| RajaOngkir return 400 | API key tier Starter tidak support endpoint Pro | Pastikan pakai API key tier Pro (bukan Starter) untuk endpoint cost dan waybill |

### 15.6 Iteration Patterns (saat Claude Code mengalami hambatan)

1. **Jika TypeScript error memblokir kompilasi:**
   Perbaiki type error terlebih dahulu, jangan pernah bypass dengan `any` atau `@ts-ignore`.
   Jika type berasal dari library pihak ketiga, tambahkan deklarasi `d.ts` yang proper di `src/types/`.
   Contoh: Midtrans Snap global sudah ada template-nya di `src/types/midtrans.d.ts`.

2. **Jika test atau smoke test gagal lebih dari 3 kali:**
   Periksa FIXTURE (data seed) terlebih dahulu, bukan assertion-nya.
   Baca ulang §12 acceptance criterion yang bersesuaian.
   Jangan perlemah assertion agar test lulus karena itu berarti fitur belum selesai.

3. **Jika halaman Next.js memunculkan error "Client Component cannot import Server Component":**
   Pindahkan fetch data ke Server Component parent.
   Gunakan pola: Server Component fetch data, lalu pass data sebagai props ke Client Component.
   Semua komponen di `src/components/` adalah Client Component kecuali jika namanya berakhiran `.server.tsx`.

4. **Jika Drizzle query mengembalikan relasi yang salah:**
   Periksa definisi `relations()` di `src/lib/db/schema.ts`.
   Gunakan `db.query.<table>.findMany({ with: { <relation>: true } })` bukan join manual.

5. **Jika Midtrans webhook tidak memperbarui database:**
   Periksa apakah signature key valid di `/api/webhooks/midtrans`.
   Cek Midtrans Dashboard > Notification untuk melihat log pengiriman webhook.
   Di sandbox, gunakan ngrok untuk expose localhost ke webhook Midtrans.

### 15.7 Definition of Done

Proyek siap ship ketika semua checklist berikut terpenuhi:

- [ ] `pnpm typecheck` lulus tanpa error
- [ ] `pnpm test` lulus semua test (0 gagal)
- [ ] `pnpm build` sukses tanpa error (warning terkait image optimization dapat diabaikan)
- [ ] Semua 10 smoke test di §15.4 lulus
- [ ] Semua 22 acceptance criteria di §12 dapat diverifikasi
- [ ] `.env.example` memiliki semua variabel yang disebut di §11 dengan komentar penjelasan
- [ ] `GET /api/health` returns `{"ok":true}` di production URL
- [ ] `README.md` ada dengan quickstart yang sama persis dengan §15.2
- [ ] PWA manifest valid (cek via Chrome DevTools > Application > Manifest)
- [ ] Lighthouse mobile score: Performance > 70, Accessibility > 90
- [ ] Midtrans webhook URL terkonfigurasi di Midtrans Dashboard production
- [ ] Fonnte device terhubung dan OTP terkirim ke nomor test
- [ ] R2 bucket public access aktif dengan custom domain

### 15.8 Handoff Status

```
Initial generation: Dokumen PRD selesai, menunggu AI executor (Claude Code / Cursor)
Next step: Buka folder proyek di Claude Code, lalu kirim prompt:

"Implement this PRD section by section, starting with §3 folder structure,
then §4 schema (run pnpm db:push after), then §5 API (run pnpm typecheck after),
then §6-8 frontend. Run §15.3 verification gate after each section.
Read CLAUDE.md first before writing any code."
```