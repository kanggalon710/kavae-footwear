import type { MetadataRoute } from "next";
import { TOKO } from "@/lib/toko";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // Panel kelola & alur checkout tidak perlu diindeks mesin pencari.
        disallow: ["/kelola", "/checkout"],
      },
    ],
    sitemap: `${TOKO.domain}/sitemap.xml`,
    host: TOKO.domain,
  };
}
