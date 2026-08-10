export type CategorySlug =
  | "sendal"
  | "sneaker"
  | "loafer"
  | "boot"
  | "pantofel"
  | "slipon"
  | "wanita"
  | "anak";

export interface Product {
  id: string;
  nama: string;
  kategori: string;
  kategoriSlug: CategorySlug;
  harga: number;
  hargaCoret?: number;
  gambar: string;
  /** Ukuran EUR yang stoknya masih ada. */
  ukuran: number[];
  bahan: string;
  konstruksi: string;
  beratGram: number;
  bengkel: string;
  stok: number;
  terjual: number;
  rating: number;
  jumlahUlasan: number;
  ringkasan: string;
}

/**
 * Katalog awal (seed). Panel Kelola menyalin ini ke localStorage saat pertama
 * dibuka, lalu pemilik toko bisa menambah/mengubah dari sana.
 */
export const KATALOG_AWAL: Product[] = [
  {
    id: "SND-01",
    nama: "Sandal Slop Cognac",
    kategori: "Sendal kulit",
    kategoriSlug: "sendal",
    harga: 239000,
    hargaCoret: 315000,
    gambar: "/images/gen_sandal_slop.jpg",
    ukuran: [39, 40, 41, 42, 43, 44],
    bahan: "Kulit sapi pull-up Sukaregang",
    konstruksi: "Jahit tangan, sol karet cetak",
    beratGram: 420,
    bengkel: "Bengkel Pak Tarya · Sukaregang",
    stok: 34,
    terjual: 812,
    rating: 4.9,
    jumlahUlasan: 214,
    ringkasan:
      "Satu potong kulit tanpa sambungan di bagian atas. Dipakai tanpa kaus kaki pun tidak menggigit tumit.",
  },
  {
    id: "SND-02",
    nama: "Sandal Anyam Priangan",
    kategori: "Sendal kulit",
    kategoriSlug: "sendal",
    harga: 249000,
    hargaCoret: 329000,
    gambar: "/images/gen_ethnik.jpg",
    ukuran: [39, 40, 41, 42, 43, 44],
    bahan: "Kulit sapi samak nabati",
    konstruksi: "Anyam tangan, sol kulit lapis karet",
    beratGram: 455,
    bengkel: "Bengkel Bu Enok · Tarogong",
    stok: 18,
    terjual: 596,
    rating: 4.8,
    jumlahUlasan: 163,
    ringkasan:
      "Anyaman tumpang tiga khas perajin Priangan. Makin sering dipakai, warnanya makin gelap merata.",
  },
  {
    id: "SNK-01",
    nama: "Sneaker Kanvas Vulkanisir",
    kategori: "Sneaker",
    kategoriSlug: "sneaker",
    harga: 199000,
    gambar: "/images/gen_sneaker.jpg",
    ukuran: [38, 39, 40, 41, 42, 43],
    bahan: "Kanvas 14 oz, lidah kulit suede",
    konstruksi: "Vulkanisir panas 90 menit",
    beratGram: 610,
    bengkel: "Bengkel Kang Dedi · Garut Kota",
    stok: 52,
    terjual: 1340,
    rating: 4.7,
    jumlahUlasan: 388,
    ringkasan:
      "Sol digodok menyatu dengan badan sepatu, bukan dilem. Bagian yang paling sering lepas di sneaker murah justru paling kuat di sini.",
  },
  {
    id: "LFR-01",
    nama: "Loafer Penny Heritage",
    kategori: "Loafer",
    kategoriSlug: "loafer",
    harga: 349000,
    hargaCoret: 459000,
    gambar: "/images/gen_loafer.jpg",
    ukuran: [39, 40, 41, 42, 43],
    bahan: "Kulit box calf semir tangan",
    konstruksi: "Blake stitch, sol kulit",
    beratGram: 680,
    bengkel: "Bengkel Pak Ade · Sukaregang",
    stok: 12,
    terjual: 421,
    rating: 4.9,
    jumlahUlasan: 132,
    ringkasan:
      "Ujungnya disemir bertingkat sampai gelap. Cukup rapi untuk kantor, cukup lentur untuk dipakai seharian.",
  },
  {
    id: "BOT-01",
    nama: "Boot Kerja Goodyear Welt",
    kategori: "Boot",
    kategoriSlug: "boot",
    harga: 489000,
    hargaCoret: 640000,
    gambar: "/images/gen_boot.jpg",
    ukuran: [40, 41, 42, 43, 44],
    bahan: "Kulit crazy horse 2 mm",
    konstruksi: "Goodyear welt, sol bisa diganti",
    beratGram: 940,
    bengkel: "Bengkel Pak Ade · Sukaregang",
    stok: 9,
    terjual: 268,
    rating: 4.9,
    jumlahUlasan: 97,
    ringkasan:
      "Solnya dijahit, bukan dilem, jadi bisa diganti kalau tipis. Umur pakainya diukur tahun, bukan bulan.",
  },
  {
    id: "SND-03",
    nama: "Sandal Gunung Tali Dua",
    kategori: "Sendal kulit",
    kategoriSlug: "sendal",
    harga: 229000,
    gambar: "/images/gen_sandal_tali.jpg",
    ukuran: [39, 40, 41, 42, 43, 44],
    bahan: "Kulit pull-up, tali webbing",
    konstruksi: "Jahit tangan, sol karet vibram lokal",
    beratGram: 480,
    bengkel: "Bengkel Kang Dedi · Garut Kota",
    stok: 27,
    terjual: 733,
    rating: 4.8,
    jumlahUlasan: 190,
    ringkasan:
      "Dua tali yang bisa disetel, jadi tetap nyaman kalau kaki bengkak sore hari. Tahan kena air.",
  },
];

/**
 * Semua kategori yang bisa dipilih saat menambah produk.
 * `pendek` dipakai di saringan etalase, `label` di form kelola.
 */
export const KATEGORI_PILIHAN: {
  slug: CategorySlug;
  label: string;
  pendek: string;
}[] = [
  { slug: "sendal", label: "Sendal kulit", pendek: "Sendal" },
  { slug: "sneaker", label: "Sneaker", pendek: "Sneaker" },
  { slug: "loafer", label: "Loafer", pendek: "Loafer" },
  { slug: "boot", label: "Boot", pendek: "Boot" },
  { slug: "pantofel", label: "Pantofel formal", pendek: "Pantofel" },
  { slug: "slipon", label: "Slip-on", pendek: "Slip-on" },
  { slug: "wanita", label: "Sepatu wanita", pendek: "Wanita" },
  { slug: "anak", label: "Sepatu anak", pendek: "Anak" },
];

/** Awalan kode SKU per kategori, mengikuti gaya seed (SND-01, SNK-01, …). */
export const KODE_KATEGORI: Record<CategorySlug, string> = {
  sendal: "SND",
  sneaker: "SNK",
  loafer: "LFR",
  boot: "BOT",
  pantofel: "PTF",
  slipon: "SLP",
  wanita: "WNT",
  anak: "ANK",
};

/**
 * Saringan untuk etalase: hanya kategori yang benar-benar punya produk.
 * Jadi pembeli tak pernah menemui kategori kosong, dan kategori baru muncul
 * sendiri begitu produk pertamanya ditambahkan lewat panel kelola.
 */
export function saringanKategori(
  produk: Product[],
): { slug: CategorySlug | "semua"; label: string; jumlah: number }[] {
  const hitung = new Map<CategorySlug, number>();
  for (const p of produk) {
    hitung.set(p.kategoriSlug, (hitung.get(p.kategoriSlug) ?? 0) + 1);
  }

  const terpakai = KATEGORI_PILIHAN.filter((k) => (hitung.get(k.slug) ?? 0) > 0).map((k) => ({
    slug: k.slug as CategorySlug | "semua",
    label: k.pendek,
    jumlah: hitung.get(k.slug) ?? 0,
  }));

  return [{ slug: "semua" as const, label: "Semua", jumlah: produk.length }, ...terpakai];
}

export function formatRupiah(nominal: number): string {
  return "Rp " + nominal.toLocaleString("id-ID");
}

/** Satu angka di belakang koma, pakai koma seperti kebiasaan Indonesia. */
export function formatCm(cm: number): string {
  return cm.toFixed(1).replace(".", ",");
}

/** Panjang kaki (cm) → ukuran EUR. Dipakai penggaris hero dan modal ukuran. */
export function cmKeEur(cm: number, lebar: boolean): number {
  const dasar = Math.round((cm + 1.5) * 1.5);
  const hasil = lebar ? dasar + 1 : dasar;
  return Math.min(46, Math.max(36, hasil));
}

export const RENTANG_CM = { min: 22.5, max: 29, step: 0.1 } as const;

export const SEMUA_UKURAN = [36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46] as const;
