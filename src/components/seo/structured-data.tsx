import React from "react";
import { TOKO, alamatMapsQuery } from "@/lib/toko";
import { KATALOG_AWAL, formatRupiah } from "@/lib/catalog";
import { jsonLd } from "@/lib/json-ld";

/**
 * Data terstruktur schema.org supaya Google memahami ini toko sepatu lokal
 * di Garut lengkap dengan katalog, harga, jam buka, dan lokasi.
 * Dirender di server; crawler membaca katalog awal (KATALOG_AWAL).
 */
export function StructuredData() {
  const { domain, geo, alamat } = TOKO;
  const gambarUtama = `${domain}/images/gen_flatlay.jpg`;

  const hargaTermurah = Math.min(...KATALOG_AWAL.map((p) => p.harga));
  const hargaTermahal = Math.max(...KATALOG_AWAL.map((p) => p.harga));

  const toko = {
    "@context": "https://schema.org",
    "@type": "ShoeStore",
    "@id": `${domain}/#toko`,
    name: TOKO.namaLengkap,
    alternateName: TOKO.nama,
    description: `Toko sepatu dan sandal kulit asli buatan pengrajin Sukaregang, ${alamat.kabupaten}. Dijahit tangan, ukuran dijamin pas, kirim ke seluruh Indonesia.`,
    image: gambarUtama,
    logo: `${domain}/icon.svg`,
    url: domain,
    telephone: `+${TOKO.teleponInternasional}`,
    priceRange: `${formatRupiah(hargaTermurah)}–${formatRupiah(hargaTermahal)}`,
    currenciesAccepted: "IDR",
    paymentAccepted: "QRIS, GoPay, OVO, DANA, ShopeePay, Virtual Account, COD",
    address: {
      "@type": "PostalAddress",
      streetAddress: `${alamat.jalan}, Kel. ${alamat.kelurahan}, Kec. ${alamat.kecamatan}`,
      addressLocality: alamat.kabupaten,
      addressRegion: alamat.provinsi,
      postalCode: alamat.kodePos,
      addressCountry: alamat.negara,
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: geo.lat,
      longitude: geo.lng,
    },
    hasMap: `https://www.google.com/maps?q=${alamatMapsQuery}`,
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: TOKO.jamStructured.hari,
        opens: TOKO.jamStructured.buka,
        closes: TOKO.jamStructured.tutup,
      },
    ],
    sameAs: [`https://wa.me/${TOKO.teleponInternasional}`],
    areaServed: "ID",
  };

  const situs = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${domain}/#situs`,
    url: domain,
    name: TOKO.namaLengkap,
    inLanguage: "id-ID",
    publisher: { "@id": `${domain}/#toko` },
  };

  const daftarProduk = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Katalog Kavae",
    itemListElement: KATALOG_AWAL.map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "Product",
        name: p.nama,
        image: p.gambar.startsWith("http") ? p.gambar : `${domain}${p.gambar}`,
        description: p.ringkasan,
        category: p.kategori,
        material: p.bahan,
        sku: p.id,
        brand: { "@type": "Brand", name: TOKO.nama },
        aggregateRating: {
          "@type": "AggregateRating",
          ratingValue: p.rating,
          reviewCount: p.jumlahUlasan,
          bestRating: 5,
        },
        offers: {
          "@type": "Offer",
          price: p.harga,
          priceCurrency: "IDR",
          availability:
            p.stok > 0
              ? "https://schema.org/InStock"
              : "https://schema.org/OutOfStock",
          url: `${domain}/#katalog`,
          seller: { "@id": `${domain}/#toko` },
        },
      },
    })),
  };

  return (
    <>
      {[toko, situs, daftarProduk].map((data, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLd(data) }}
        />
      ))}
    </>
  );
}
