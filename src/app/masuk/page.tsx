import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/domain/auth/login-form";
import { COOKIE_SESI, verifikasiSesi, nextAman } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Masuk",
  robots: { index: false, follow: false },
};

export default async function MasukPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const sp = await searchParams;
  const tujuan = nextAman(sp.next);

  // Sudah login? Langsung ke panel.
  const token = (await cookies()).get(COOKIE_SESI)?.value;
  if (await verifikasiSesi(token)) redirect(tujuan);

  return (
    <main className="min-h-screen bg-bg">
      <LoginForm next={tujuan} />
    </main>
  );
}
