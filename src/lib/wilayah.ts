/**
 * Wilayah Indonesia untuk pilihan alamat + penentuan zona ongkir.
 * Zona dihitung relatif dari asal pengiriman: Garut, Jawa Barat.
 * Ini data patokan (bukan RajaOngkir); cukup untuk checkout berjalan dan
 * mudah diganti sumber resmi lewat satu titik (lihat src/lib/ongkir.ts).
 */

export type Zona = 1 | 2 | 3 | 4 | 5 | 6;

export interface Kota {
  id: string;
  nama: string;
  zona: Zona;
}

export interface Provinsi {
  nama: string;
  kota: Kota[];
}

const k = (id: string, nama: string, zona: Zona): Kota => ({ id, nama, zona });

export const WILAYAH: Provinsi[] = [
  {
    nama: "Jawa Barat",
    kota: [
      k("jabar-garut", "Garut", 1),
      k("jabar-tasikmalaya", "Tasikmalaya", 1),
      k("jabar-ciamis", "Ciamis", 1),
      k("jabar-banjar", "Banjar", 1),
      k("jabar-sumedang", "Sumedang", 1),
      k("jabar-bandung", "Bandung", 1),
      k("jabar-bandung-barat", "Bandung Barat", 1),
      k("jabar-cimahi", "Cimahi", 1),
      k("jabar-kuningan", "Kuningan", 1),
      k("jabar-majalengka", "Majalengka", 1),
      k("jabar-cianjur", "Cianjur", 2),
      k("jabar-sukabumi", "Sukabumi", 2),
      k("jabar-bogor", "Bogor", 2),
      k("jabar-depok", "Depok", 2),
      k("jabar-bekasi", "Bekasi", 2),
      k("jabar-karawang", "Karawang", 2),
      k("jabar-purwakarta", "Purwakarta", 2),
      k("jabar-subang", "Subang", 2),
      k("jabar-indramayu", "Indramayu", 2),
      k("jabar-cirebon", "Cirebon", 2),
    ],
  },
  {
    nama: "DKI Jakarta",
    kota: [
      k("dki-jakarta-pusat", "Jakarta Pusat", 2),
      k("dki-jakarta-utara", "Jakarta Utara", 2),
      k("dki-jakarta-barat", "Jakarta Barat", 2),
      k("dki-jakarta-selatan", "Jakarta Selatan", 2),
      k("dki-jakarta-timur", "Jakarta Timur", 2),
    ],
  },
  {
    nama: "Banten",
    kota: [
      k("banten-serang", "Serang", 2),
      k("banten-cilegon", "Cilegon", 2),
      k("banten-tangerang", "Tangerang", 2),
      k("banten-tangerang-selatan", "Tangerang Selatan", 2),
      k("banten-pandeglang", "Pandeglang", 2),
      k("banten-lebak", "Lebak", 2),
    ],
  },
  {
    nama: "Jawa Tengah",
    kota: [
      k("jateng-semarang", "Semarang", 3),
      k("jateng-solo", "Surakarta (Solo)", 3),
      k("jateng-magelang", "Magelang", 3),
      k("jateng-pekalongan", "Pekalongan", 3),
      k("jateng-tegal", "Tegal", 3),
      k("jateng-purwokerto", "Banyumas (Purwokerto)", 3),
      k("jateng-kudus", "Kudus", 3),
      k("jateng-cilacap", "Cilacap", 3),
    ],
  },
  {
    nama: "DI Yogyakarta",
    kota: [
      k("diy-yogyakarta", "Yogyakarta", 3),
      k("diy-sleman", "Sleman", 3),
      k("diy-bantul", "Bantul", 3),
      k("diy-gunungkidul", "Gunungkidul", 3),
      k("diy-kulon-progo", "Kulon Progo", 3),
    ],
  },
  {
    nama: "Jawa Timur",
    kota: [
      k("jatim-surabaya", "Surabaya", 3),
      k("jatim-malang", "Malang", 3),
      k("jatim-sidoarjo", "Sidoarjo", 3),
      k("jatim-gresik", "Gresik", 3),
      k("jatim-kediri", "Kediri", 3),
      k("jatim-jember", "Jember", 3),
      k("jatim-banyuwangi", "Banyuwangi", 3),
      k("jatim-madiun", "Madiun", 3),
    ],
  },
  {
    nama: "Bali",
    kota: [
      k("bali-denpasar", "Denpasar", 4),
      k("bali-badung", "Badung", 4),
      k("bali-gianyar", "Gianyar", 4),
      k("bali-buleleng", "Buleleng (Singaraja)", 4),
    ],
  },
  {
    nama: "Nusa Tenggara Barat",
    kota: [
      k("ntb-mataram", "Mataram", 4),
      k("ntb-lombok-timur", "Lombok Timur", 4),
      k("ntb-bima", "Bima", 4),
      k("ntb-sumbawa", "Sumbawa", 4),
    ],
  },
  {
    nama: "Lampung",
    kota: [
      k("lampung-bandar-lampung", "Bandar Lampung", 4),
      k("lampung-metro", "Metro", 4),
      k("lampung-lampung-timur", "Lampung Timur", 4),
    ],
  },
  {
    nama: "Sumatera Selatan",
    kota: [
      k("sumsel-palembang", "Palembang", 4),
      k("sumsel-lubuklinggau", "Lubuklinggau", 4),
      k("sumsel-prabumulih", "Prabumulih", 4),
    ],
  },
  {
    nama: "Bengkulu",
    kota: [k("bengkulu-kota", "Bengkulu", 4), k("bengkulu-rejang-lebong", "Rejang Lebong", 4)],
  },
  {
    nama: "Kepulauan Bangka Belitung",
    kota: [k("babel-pangkalpinang", "Pangkalpinang", 4), k("babel-belitung", "Belitung", 4)],
  },
  {
    nama: "Sumatera Barat",
    kota: [
      k("sumbar-padang", "Padang", 5),
      k("sumbar-bukittinggi", "Bukittinggi", 5),
      k("sumbar-payakumbuh", "Payakumbuh", 5),
    ],
  },
  {
    nama: "Riau",
    kota: [k("riau-pekanbaru", "Pekanbaru", 5), k("riau-dumai", "Dumai", 5)],
  },
  {
    nama: "Kepulauan Riau",
    kota: [k("kepri-batam", "Batam", 5), k("kepri-tanjungpinang", "Tanjungpinang", 5)],
  },
  {
    nama: "Jambi",
    kota: [k("jambi-kota", "Jambi", 5), k("jambi-sungai-penuh", "Sungai Penuh", 5)],
  },
  {
    nama: "Sumatera Utara",
    kota: [
      k("sumut-medan", "Medan", 5),
      k("sumut-binjai", "Binjai", 5),
      k("sumut-pematangsiantar", "Pematangsiantar", 5),
    ],
  },
  {
    nama: "Aceh",
    kota: [k("aceh-banda-aceh", "Banda Aceh", 5), k("aceh-lhokseumawe", "Lhokseumawe", 5)],
  },
  {
    nama: "Kalimantan Barat",
    kota: [k("kalbar-pontianak", "Pontianak", 5), k("kalbar-singkawang", "Singkawang", 5)],
  },
  {
    nama: "Kalimantan Tengah",
    kota: [k("kalteng-palangkaraya", "Palangka Raya", 5), k("kalteng-sampit", "Sampit", 5)],
  },
  {
    nama: "Kalimantan Selatan",
    kota: [k("kalsel-banjarmasin", "Banjarmasin", 5), k("kalsel-banjarbaru", "Banjarbaru", 5)],
  },
  {
    nama: "Kalimantan Timur",
    kota: [
      k("kaltim-samarinda", "Samarinda", 5),
      k("kaltim-balikpapan", "Balikpapan", 5),
      k("kaltim-bontang", "Bontang", 5),
    ],
  },
  {
    nama: "Kalimantan Utara",
    kota: [k("kaltara-tarakan", "Tarakan", 5), k("kaltara-bulungan", "Bulungan", 5)],
  },
  {
    nama: "Sulawesi Selatan",
    kota: [
      k("sulsel-makassar", "Makassar", 6),
      k("sulsel-parepare", "Parepare", 6),
      k("sulsel-palopo", "Palopo", 6),
    ],
  },
  {
    nama: "Sulawesi Utara",
    kota: [k("sulut-manado", "Manado", 6), k("sulut-bitung", "Bitung", 6)],
  },
  {
    nama: "Sulawesi Tengah",
    kota: [k("sulteng-palu", "Palu", 6), k("sulteng-poso", "Poso", 6)],
  },
  {
    nama: "Sulawesi Tenggara",
    kota: [k("sultra-kendari", "Kendari", 6), k("sultra-baubau", "Baubau", 6)],
  },
  {
    nama: "Sulawesi Barat",
    kota: [k("sulbar-mamuju", "Mamuju", 6)],
  },
  {
    nama: "Gorontalo",
    kota: [k("gorontalo-kota", "Gorontalo", 6)],
  },
  {
    nama: "Nusa Tenggara Timur",
    kota: [
      k("ntt-kupang", "Kupang", 6),
      k("ntt-ende", "Ende", 6),
      k("ntt-maumere", "Maumere", 6),
    ],
  },
  {
    nama: "Maluku",
    kota: [k("maluku-ambon", "Ambon", 6), k("maluku-tual", "Tual", 6)],
  },
  {
    nama: "Maluku Utara",
    kota: [k("malut-ternate", "Ternate", 6), k("malut-sofifi", "Sofifi", 6)],
  },
  {
    nama: "Papua",
    kota: [k("papua-jayapura", "Jayapura", 6), k("papua-merauke", "Merauke", 6)],
  },
  {
    nama: "Papua Barat",
    kota: [k("pabar-manokwari", "Manokwari", 6), k("pabar-sorong", "Sorong", 6)],
  },
];

const PETA_KOTA: Map<string, { kota: Kota; provinsi: string }> = new Map();
for (const prov of WILAYAH) {
  for (const kota of prov.kota) {
    PETA_KOTA.set(kota.id, { kota, provinsi: prov.nama });
  }
}

export function cariKota(id: string): { kota: Kota; provinsi: string } | undefined {
  return PETA_KOTA.get(id);
}
