import React from "react";
import { ShieldAlert, ShieldCheck } from "lucide-react";
import { kredensialMasihBawaan } from "@/lib/auth";

/**
 * Server component: membaca env di server, jadi nilai sandi tidak pernah
 * ikut terkirim ke browser — hanya status "sudah diganti atau belum".
 */
export function SecurityNotice() {
  const bawaan = kredensialMasihBawaan();

  if (!bawaan) {
    return (
      <div className="mt-6 flex items-start gap-3 border border-ok/40 bg-ok/5 p-4">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-ok" />
        <p className="text-[13px] leading-relaxed text-ink-2">
          <strong className="text-ok">Kredensial sudah diatur sendiri.</strong> Panel aman untuk
          tayang.
        </p>
      </div>
    );
  }

  return (
    <div className="mt-6 flex items-start gap-3 border border-danger/50 bg-danger/5 p-4">
      <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-danger" />
      <div className="text-[13px] leading-relaxed text-ink-2">
        <strong className="text-danger">Belum siap tayang.</strong> Panel masih memakai kata sandi
        bawaan yang tertulis di dokumentasi. Atur variabel berikut di server sebelum rilis:
        <ul className="mono mt-2 space-y-1 text-[11px] uppercase tracking-wider text-ink-3">
          <li>KAVAE_AUTH_SECRET (acak, minimal 32 karakter)</li>
          <li>KAVAE_ADMIN_PASSWORD</li>
          <li>KAVAE_ADMIN_USER (opsional)</li>
        </ul>
        <p className="mt-2 text-[12px] text-ink-3">
          Selama belum diatur, login otomatis diblokir di mode produksi.
        </p>
      </div>
    </div>
  );
}
