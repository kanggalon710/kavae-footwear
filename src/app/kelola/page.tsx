import type { Metadata } from "next";
import { Dashboard } from "@/components/domain/kelola/dashboard";

export const metadata: Metadata = {
  title: "Ringkasan",
  robots: { index: false, follow: false },
};

export default function KelolaPage() {
  return <Dashboard />;
}
