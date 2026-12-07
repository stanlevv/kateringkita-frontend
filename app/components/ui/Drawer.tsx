// Komponen Drawer: panel yang meluncur dari sisi layar, dibangun di atas Dialog.
// Dipakai OrderSlipDrawer (slip pesanan) dan MobileNav (menu navigasi).
// "use client": komponen ini berjalan di peramban (client component) karena menerima fungsi `onClose` dan dipakai
// komponen klien.
"use client";

import { useEffect, useState, type ReactNode } from "react";
import { cx } from "./cx";
import { Dialog } from "./Dialog";

/** Lama animasi tutup (ms); sama dengan durasi kk-laci-*-keluar di globals.css. */
const CLOSE_MS = 200;

/**
 * Panel samping: di desktop menempel di kanan (atau kiri), di bawah 768 px selebar layar. Meluncur masuk saat dibuka
 * dan meluncur keluar saat ditutup; instan bila perangkat memakai pengaturan kurangi gerakan.
 * @param props.open tampil atau tidak
 * @param props.onClose dipanggil saat pengguna menutup (tombol Tutup atau Esc)
 * @param props.title judul panel
 * @param props.children isi panel
 * @param props.side `"right"` (bawaan) atau `"left"` untuk menu navigasi yang dibuka dari rail sidebar
 * @returns Dialog bergaya panel
 */
export function Drawer({
  open,
  onClose,
  title,
  children,
  side = "right",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  side?: "left" | "right";
}) {
  // 1. Dialog tetap terbuka sebentar setelah `open` menjadi false supaya animasi keluar sempat terlihat.
  const [shown, setShown] = useState(open);
  if (open && !shown) setShown(true);
  const closing = shown && !open;
  useEffect(() => {
    if (!closing) return;
    const reduceMotion = !window.matchMedia || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = setTimeout(() => setShown(false), reduceMotion ? 0 : CLOSE_MS);
    return () => clearTimeout(timer);
  }, [closing]);
  // 2. Keyframe dari globals.css: masuk saat terbuka, keluar saat sedang ditutup.
  const left = side === "left";
  const motionClass = closing
    ? cx(
        left
          ? "animate-[kk-laci-kiri-keluar_200ms_ease-in_forwards]"
          : "animate-[kk-laci-kanan-keluar_200ms_ease-in_forwards]",
        "backdrop:animate-[kk-latar-keluar_200ms_ease-in_forwards]",
      )
    : cx(
        left ? "animate-[kk-laci-kiri-masuk_200ms_ease-out]" : "animate-[kk-laci-kanan-masuk_200ms_ease-out]",
        "backdrop:animate-[kk-latar-masuk_200ms_ease-out]",
      );
  return (
    <Dialog
      open={shown}
      onClose={onClose}
      title={title}
      className={cx(
        left
          ? "ml-0 mr-auto h-dvh max-h-none w-full rounded-none md:w-72"
          : "mr-0 ml-auto h-dvh max-h-none w-full rounded-none md:w-[28rem]",
        motionClass,
        "motion-reduce:animate-none motion-reduce:backdrop:animate-none",
      )}
    >
      {children}
    </Dialog>
  );
}
