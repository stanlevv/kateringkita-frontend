// Menjalankan tur sorotan dengan pustaka driver.js (menggelapkan layar kecuali elemen yang dijelaskan).
// Berkas ini dimuat dinamis oleh OnboardingProvider saat tur dimulai, jadi driver.js tidak ikut diunduh di halaman
// yang tidak memakai tur.
import { driver } from "driver.js";
import "driver.js/dist/driver.css";
import "./tour.css";
import type { TourStep } from "@/lib/tour";

/** Elemen yang tidak ada atau tersembunyi (mis. panel kuota yang menjadi tab di tablet) dilewati. */
const isVisible = (target: string) => (document.querySelector(target)?.getClientRects().length ?? 0) > 0;

/**
 * Memulai tur pada langkah yang elemennya terlihat.
 * @param steps langkah tur dari lib/tour.ts
 * @param onFinish dipanggil saat tur selesai atau ditutup di tengah jalan
 * @returns false bila tidak ada satu pun elemen yang bisa disorot (tur tidak dimulai)
 */
export function runTour(steps: TourStep[], onFinish: () => void): boolean {
  // 1. Ambil langkah yang elemennya tampil.
  const visibleSteps = steps
    .filter((step) => isVisible(step.target))
    .map((step) => ({ element: step.target, popover: { title: step.title, description: step.body } }));
  if (visibleSteps.length === 0) return false;
  // 2. Hormati pengaturan "kurangi gerakan" di perangkat: tanpa animasi dan tanpa gulir halus.
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // 3. Mulai tur dengan teks bahasa Indonesia. Elemen yang hilang di tengah tur (halaman berubah) dilewati.
  driver({
    steps: visibleSteps,
    animate: !reduceMotion,
    smoothScroll: !reduceMotion,
    showProgress: true,
    progressText: "Langkah {{current}} dari {{total}}",
    nextBtnText: "Lanjut",
    prevBtnText: "Kembali",
    doneBtnText: "Selesai",
    closeBtnLabel: "Tutup panduan",
    popoverClass: "kk-tour",
    overlayColor: "rgb(26 21 17)",
    overlayOpacity: 0.55,
    stagePadding: 6,
    stageRadius: 12,
    skipMissingElement: true,
    onDestroyed: onFinish,
  }).drive();
  return true;
}
