import type { Metadata } from "next";
import { OrderManager } from "@/components/domain/kelola/order-manager";

export const metadata: Metadata = {
  title: "Pesanan",
  robots: { index: false, follow: false },
};

export default function KelolaPesananPage() {
  return <OrderManager />;
}
