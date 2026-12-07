// Komponen MotionProvider: pengaturan bersama animasi Motion. Dipakai layout dashboard penjual.
// "use client": MotionConfig memakai context React, jadi harus berjalan di peramban.
"use client";

import type { ReactNode } from "react";
import { MotionConfig } from "motion/react";

/**
 * Membungkus halaman supaya semua animasi Motion di dalamnya menjadi instan saat pengguna memilih "kurangi gerakan"
 * di perangkatnya.
 * @param props.children isi halaman
 * @returns pembungkus MotionConfig
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
