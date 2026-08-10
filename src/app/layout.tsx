import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, IBM_Plex_Sans, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { TOKO, alamatSatuBaris } from "@/lib/toko";
import { StructuredData } from "@/components/seo/structured-data";

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-display",
  display: "swap",
});

const body = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-body",
  display: "swap",
});

const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(TOKO.domain),
  title: {
    default: "Kavae · Sepatu & Sandal Kulit Asli Garut, Dijahit Tangan",
    template: "%s · Kavae Footwear",
  },
  description:
    "Kavae — toko sepatu dan sandal kulit asli buatan pengrajin Sukaregang, Garut. Ukur kaki lewat penggaris di halaman ini biar ukurannya pas, lalu pesan. Bayar QRIS, GoPay, VA, atau COD. Kirim ke seluruh Indonesia.",
  applicationName: "Kavae Footwear",
  keywords: [
    "sepatu kulit Garut",
    "sandal kulit Garut",
    "sepatu kulit Sukaregang",
    "kulit Garut asli",
    "sepatu kulit pria",
    "sandal kulit pria",
    "sepatu kulit handmade",
    "toko sepatu Garut",
    "sepatu pengrajin lokal",
    "Kavae",
  ],
  authors: [{ name: "Kavae Footwear" }],
  creator: "Kavae Footwear",
  publisher: "Kavae Footwear",
  category: "shopping",
  manifest: "/manifest.json",
  alternates: { canonical: "/" },
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/icon.svg" }],
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: TOKO.domain,
    siteName: "Kavae Footwear",
    title: "Kavae · Sepatu & Sandal Kulit Asli Garut",
    description:
      "Sepatu dan sandal kulit jahit tangan dari Sukaregang, Garut. Ukur panjang kaki di halaman depan, kami cocokkan ukurannya. Kirim ke seluruh Indonesia.",
    images: [
      {
        url: "/images/gen_flatlay.jpg",
        width: 1280,
        height: 720,
        alt: "Sepatu dan sandal kulit Kavae dari Garut",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Kavae · Sepatu & Sandal Kulit Asli Garut",
    description:
      "Alas kaki kulit jahit tangan dari Sukaregang, Garut. Ukur dulu lewat penggaris, baru pesan.",
    images: ["/images/gen_flatlay.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
  other: {
    // Sinyal geografis untuk pencarian lokal.
    "geo.region": "ID-JB",
    "geo.placename": `${TOKO.alamat.kecamatan}, ${TOKO.alamat.kabupaten}`,
    "geo.position": `${TOKO.geo.lat};${TOKO.geo.lng}`,
    ICBM: `${TOKO.geo.lat}, ${TOKO.geo.lng}`,
    "business:contact_data:street_address": TOKO.alamat.jalan,
    "business:contact_data:locality": TOKO.alamat.kabupaten,
    "business:contact_data:region": TOKO.alamat.provinsi,
    "business:contact_data:postal_code": TOKO.alamat.kodePos,
    "business:contact_data:country_name": "Indonesia",
    "business:contact_data:phone_number": `+${TOKO.teleponInternasional}`,
    "full-address": alamatSatuBaris,
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#d9e0e3" },
    { media: "(prefers-color-scheme: dark)", color: "#0a101c" },
  ],
};

// Menghindari kedip tema: kelas dipasang sebelum paint pertama.
const themeScript = `(function(){try{var t=localStorage.getItem('theme');if(!t){t=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';}document.documentElement.classList.add(t);}catch(e){document.documentElement.classList.add('light');}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${display.variable} ${body.variable} ${mono.variable} scroll-smooth`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <StructuredData />
      </head>
      <body className="bg-bg text-ink-2 min-h-screen">{children}</body>
    </html>
  );
}
