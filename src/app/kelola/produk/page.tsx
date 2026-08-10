import type { Metadata } from "next";
import { ProductManager } from "@/components/domain/kelola/product-manager";

export const metadata: Metadata = {
  title: "Kelola Katalog",
  robots: { index: false, follow: false },
};

export default function KelolaProdukPage() {
  return <ProductManager />;
}
