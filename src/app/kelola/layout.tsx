import { AdminBar } from "@/components/domain/kelola/admin-bar";
import { KelolaNav } from "@/components/domain/kelola/kelola-nav";

/**
 * Layout area kelola — semua rute di bawahnya sudah dijaga middleware.
 * Bilah admin (identitas + keluar) dan navigasi panel dipasang sekali di sini.
 */
export default function KelolaLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-bg">
      <AdminBar />
      <div className="mx-auto max-w-[1200px] px-4 pb-16 pt-6 sm:px-6 lg:px-10">
        <KelolaNav />
        {children}
      </div>
    </div>
  );
}
