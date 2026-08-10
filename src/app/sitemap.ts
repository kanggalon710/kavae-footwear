import type { MetadataRoute } from "next";
import { TOKO } from "@/lib/toko";

// Tanggal rilis tetap; ganti manual saat ada perubahan besar pada konten.
const TERBIT = "2026-08-02";

export default function sitemap(): MetadataRoute.Sitemap {
  const bagian = ["", "#katalog", "#proses", "#harga", "#ulasan", "#layanan", "#lokasi"];

  return bagian.map((frag) => ({
    url: `${TOKO.domain}/${frag}`,
    lastModified: TERBIT,
    changeFrequency: frag === "#katalog" ? "weekly" : "monthly",
    priority: frag === "" ? 1 : 0.7,
  }));
}
