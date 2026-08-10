'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { MapPin, Clock, Phone, Navigation, MessageCircle } from 'lucide-react';
import { SectionHead } from '@/components/shared/motion-primitives';
import { TOKO, mapsEmbedSrc, mapsArahHref, telHref, waLink } from '@/lib/toko';

export function LocationSection() {
  const barisAlamat = [
    TOKO.alamat.jalan,
    `Kel. ${TOKO.alamat.kelurahan}, Kec. ${TOKO.alamat.kecamatan}`,
    `${TOKO.alamat.kabupaten}, ${TOKO.alamat.provinsi} ${TOKO.alamat.kodePos}`,
  ];

  return (
    <section id="lokasi" className="border-t border-line bagian">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-10">
        <SectionHead
          label="Lokasi · sentra kulit Sukaregang"
          judul={
            <>
              Mampir ke
              <br />
              bengkel kami
            </>
          }
          deskripsi="Toko dan bengkel kami satu tempat di Tarogong Kidul, Garut. Boleh datang untuk ukur langsung, coba dulu, atau ambil sendiri pesanan online."
        />

        <div className="mt-8 grid grid-cols-1 overflow-hidden border border-line lg:grid-cols-12">
          {/* Peta */}
          <div className="relative aspect-[4/3] bg-surface lg:col-span-7 lg:aspect-auto">
            <iframe
              src={mapsEmbedSrc}
              title={`Peta lokasi ${TOKO.namaLengkap} di Garut`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="absolute inset-0 h-full w-full grayscale-[35%] transition-[filter] duration-500 hover:grayscale-0"
              style={{ border: 0 }}
            />
            <span className="mono pointer-events-none absolute left-0 top-0 bg-ink px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-widest text-bg">
              {TOKO.alamat.kabupaten}
            </span>
          </div>

          {/* Rincian */}
          <div className="flex flex-col justify-between border-t border-line lg:col-span-5 lg:border-l lg:border-t-0">
            <div className="divide-y divide-line">
              <Baris ikon={<MapPin className="h-4 w-4" />} judul="Alamat toko">
                {barisAlamat.map((b) => (
                  <span key={b} className="block">
                    {b}
                  </span>
                ))}
              </Baris>

              <Baris ikon={<Clock className="h-4 w-4" />} judul="Jam buka">
                {TOKO.jam.map((j) => (
                  <span key={j.hari} className="flex justify-between gap-4">
                    <span>{j.hari}</span>
                    <span className="mono tabular-nums text-ink">
                      {j.tutup ? `${j.buka}–${j.tutup}` : j.buka}
                    </span>
                  </span>
                ))}
              </Baris>

              <Baris ikon={<Phone className="h-4 w-4" />} judul="Telepon / WhatsApp">
                <a href={telHref} className="text-ink underline decoration-line underline-offset-4 hover:decoration-accent">
                  {TOKO.teleponTampil}
                </a>
              </Baris>
            </div>

            {/* Aksi */}
            <div className="grid grid-cols-1 divide-y divide-line border-t border-line sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              <Aksi
                href={mapsArahHref}
                ikon={<Navigation className="h-4 w-4" />}
                label="Petunjuk arah"
                utama
              />
              <Aksi href={telHref} ikon={<Phone className="h-4 w-4" />} label="Telepon" />
              <Aksi
                href={waLink('Halo Kavae, saya mau tanya lokasi toko.')}
                ikon={<MessageCircle className="h-4 w-4" />}
                label="WhatsApp"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Baris({
  ikon,
  judul,
  children,
}: {
  ikon: React.ReactNode;
  judul: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex gap-4 p-5 sm:p-6">
      <span className="mt-0.5 shrink-0 text-accent">{ikon}</span>
      <div className="min-w-0">
        <span className="mono block text-[10px] uppercase tracking-widest text-ink-3">
          {judul}
        </span>
        <div className="mt-1.5 space-y-1 text-[14px] leading-relaxed text-ink-2">{children}</div>
      </div>
    </div>
  );
}

function Aksi({
  href,
  ikon,
  label,
  utama,
}: {
  href: string;
  ikon: React.ReactNode;
  label: string;
  utama?: boolean;
}) {
  const eksternal = href.startsWith('http');
  return (
    <motion.a
      href={href}
      target={eksternal ? '_blank' : undefined}
      rel={eksternal ? 'noopener noreferrer' : undefined}
      whileHover={{ y: -2 }}
      className={`mono flex items-center justify-center gap-2 px-4 py-4 text-[11px] font-semibold uppercase tracking-widest transition-colors ${
        utama ? 'bg-accent text-accent-ink hover:brightness-105' : 'text-ink-2 hover:bg-surface hover:text-ink'
      }`}
    >
      {ikon}
      {label}
    </motion.a>
  );
}
