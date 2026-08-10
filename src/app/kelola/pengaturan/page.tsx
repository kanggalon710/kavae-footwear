import type { Metadata } from "next";
import { SettingsPanel } from "@/components/domain/kelola/settings-panel";
import { SecurityNotice } from "@/components/domain/kelola/security-notice";

export const metadata: Metadata = {
  title: "Pengaturan",
  robots: { index: false, follow: false },
};

export default function KelolaPengaturanPage() {
  // SecurityNotice dirender di server supaya isi env tidak bocor ke browser.
  return <SettingsPanel catatanKeamanan={<SecurityNotice />} />;
}
