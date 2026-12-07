// Komponen CollapsibleSidebar: bingkai sidebar yang bisa diciutkan/dilebarkan; pilihannya disimpan di cookie.
// Dipakai Sidebar.
// "use client": komponen ini berjalan di peramban (client component) karena memakai state atau event.
"use client";

import { useState, type ReactNode } from "react";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { IconButton } from "@/app/components/ui/IconButton";
import { SIDEBAR_COOKIE, type SidebarMode } from "@/lib/shell";

/**
 * Bingkai sidebar. Di ≥ 1280 px tombolnya menciutkan/melebarkan sidebar dan pilihan disimpan setahun di cookie
 * `kk-sidebar` (data kecil di peramban yang ikut terkirim ke server, sehingga layout server langsung merender lebar
 * yang benar tanpa kedip). Nilai cookie "lebar"/"ringkas" tetap karena dibaca layout server dan varian CSS `sb-lebar:`.
 * Lebar berubah halus dalam 200 ms (instan bila perangkat memakai pengaturan kurangi gerakan). Isi tidak dibungkus
 * ulang selama transisi (whitespace-nowrap) dan yang belum muat dipotong (overflow-hidden).
 * Susunan: bilah logo setinggi header (64 px, sejajar kotak cari), daftar menu yang bisa digulir, lalu kaki (status
 * dapur) yang tetap menempel di bawah.
 * @param props.mode mode awal dari cookie ("lebar" atau "ringkas")
 * @param props.topContent logo di bilah atas
 * @param props.railContent tombol yang hanya tampil di rail (mis. pembuka drawer 768–1279 px)
 * @param props.footer isi kaki yang tidak ikut digulir (status dapur), opsional
 * @param props.children daftar menu
 * @returns elemen `aside`
 */
export function CollapsibleSidebar({
  mode: initialMode,
  topContent,
  railContent,
  footer,
  children,
}: {
  mode: SidebarMode;
  topContent: ReactNode;
  railContent?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
}) {
  // 1. Mode berjalan di state, mulai dari nilai cookie yang dibaca server.
  const [mode, setMode] = useState(initialMode);
  const isWide = mode === "lebar";
  // 2. Tombol menukar mode lalu menulis cookie setahun agar render server berikutnya langsung memakai mode ini.
  function toggleMode() {
    const nextMode = isWide ? "ringkas" : "lebar";
    setMode(nextMode);
    document.cookie = `${SIDEBAR_COOKIE}=${nextMode}; path=/; max-age=31536000; samesite=lax`;
  }
  const toggleButton = (
    <IconButton
      icon={isWide ? PanelLeftClose : PanelLeftOpen}
      label={isWide ? "Ciutkan menu" : "Lebarkan menu"}
      onClick={toggleMode}
    />
  );
  // 3. Tiga bagian: bilah atas tetap, tengah digulir (tanpa tanda scrollbar), kaki tetap.
  //    Tombol ciutkan ada di bilah atas saat lebar; saat ringkas, tombol lebarkan pindah ke bawah logo karena rail
  //    64 px hanya muat satu ikon per baris.
  return (
    <aside
      data-sidebar={mode}
      className="sticky top-0 hidden h-dvh w-16 shrink-0 flex-col overflow-hidden whitespace-nowrap border-r border-line bg-surface transition-[width] duration-200 ease-out motion-reduce:transition-none md:flex sb-lebar:w-64"
    >
      <div className="flex h-16 shrink-0 items-center justify-center border-b border-line px-2 sb-lebar:justify-between sb-lebar:px-3">
        {topContent}
        {isWide && <div className="hidden sb-lebar:block">{toggleButton}</div>}
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-2 [scrollbar-width:none] sb-lebar:p-3 [&::-webkit-scrollbar]:hidden">
        <div className="flex flex-col items-center gap-2 sb-lebar:hidden">
          {railContent}
          {!isWide && <div className="hidden xl:block">{toggleButton}</div>}
        </div>
        {children}
      </div>
      {footer && <div className="shrink-0 border-t border-line p-2 sb-lebar:p-3">{footer}</div>}
    </aside>
  );
}
