/**
 * Data toko Kavae — satu sumber untuk metadata, footer, peta, dan tombol kontak.
 * Ubah di sini, seluruh situs ikut berubah.
 */

export const TOKO = {
  nama: 'Kavae',
  namaLengkap: 'Kavae Footwear',
  tagline: 'Alas kaki kulit asli Garut, dijahit tangan di Sukaregang',
  // Ganti ke domain asli saat sudah dibeli. Dipakai untuk metadata & sitemap.
  domain: 'https://kavae.id',

  telepon: '0895601758100',
  // Format internasional untuk tautan (tanpa 0 depan, diawali 62).
  teleponInternasional: '62895601758100',
  teleponTampil: '0895-6017-58100',

  alamat: {
    jalan: 'Kp. Bojong Kaliki RT 004 / RW 011',
    kelurahan: 'Tarogong Kidul',
    kecamatan: 'Tarogong Kidul',
    kabupaten: 'Garut',
    provinsi: 'Jawa Barat',
    kodePos: '44151',
    negara: 'ID',
  },

  // Perkiraan titik Tarogong Kidul, Garut. Peta memakai kueri alamat (akurat);
  // koordinat ini hanya untuk data terstruktur.
  geo: { lat: -7.1957, lng: 107.8829 },

  jam: [
    { hari: 'Senin–Sabtu', buka: '08.00', tutup: '17.00' },
    { hari: 'Minggu', buka: 'Tutup', tutup: '' },
  ],

  jamStructured: {
    hari: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    buka: '08:00',
    tutup: '17:00',
  },
} as const;

export const alamatSatuBaris = [
  TOKO.alamat.jalan,
  `Kel. ${TOKO.alamat.kelurahan}`,
  `Kec. ${TOKO.alamat.kecamatan}`,
  `Kab. ${TOKO.alamat.kabupaten}`,
  TOKO.alamat.provinsi,
  TOKO.alamat.kodePos,
].join(', ');

/** Kueri alamat untuk embed & tautan Google Maps. */
export const alamatMapsQuery = encodeURIComponent(
  `${TOKO.nama}, ${alamatSatuBaris}`,
);

export const mapsEmbedSrc = `https://www.google.com/maps?q=${alamatMapsQuery}&z=15&output=embed`;
export const mapsArahHref = `https://www.google.com/maps/dir/?api=1&destination=${alamatMapsQuery}`;
export const telHref = `tel:+${TOKO.teleponInternasional}`;

/** Bangun tautan WhatsApp dengan pesan siap kirim. */
export function waLink(pesan: string): string {
  return `https://wa.me/${TOKO.teleponInternasional}?text=${encodeURIComponent(pesan)}`;
}
