import type { Metadata } from "next";
import { VoucherManager } from "@/components/domain/kelola/voucher-manager";

export const metadata: Metadata = {
  title: "Kelola Voucher",
  robots: { index: false, follow: false },
};

export default function KelolaVoucherPage() {
  return <VoucherManager />;
}
