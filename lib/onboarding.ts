// Panduan penjual baru: langkah kartu "Siapkan toko" dan catatan panduan yang sudah dilihat per akun.
// Langkah dihitung dari data toko (tidak dicentang manual). Catatan disimpan di browser (localStorage), bukan backend,
// jadi panduan bisa muncul lagi di perangkat lain; itu sengaja, karena panduan tidak memengaruhi data toko.
// Nama kunci (kk-panduan:…) dan bentuk datanya jangan diubah, nanti catatan yang sudah tersimpan hilang.

import type { VerificationStatus } from "@/types/admin";

/** Langkah kartu "Siapkan toko", berurutan seperti yang tampil. */
export type SetupStepId = "verification" | "settings" | "menu" | "bankAccount" | "store";

/** Satu langkah. `done` null = datanya tidak bisa dicek (gagal dimuat): tidak dihitung selesai, tidak menghalangi. */
export type SetupStep = { id: SetupStepId; done: boolean | null };

/** Data toko yang menentukan langkah selesai atau belum. */
export type SetupData = {
  /** Status pemeriksaan admin, null bila tidak diketahui. */
  verification: VerificationStatus | null;
  hasPickupPoints: boolean;
  hasMenus: boolean;
  /** Rekening pencairan sudah diisi; null bila data pencairan gagal dimuat. */
  hasBankAccount: boolean | null;
  storeOpen: boolean;
};

const VERIFICATION_STATUSES: readonly string[] = ["pending", "needs_fix", "verified", "suspended"];

/**
 * Mengubah nilai `verification_status` dari sesi (tipenya tidak pasti) menjadi status yang dikenal.
 * @param value nilai mentah dari data sesi penjual
 * @returns status verifikasi, atau null bila kosong atau tidak dikenal
 */
export function parseVerificationStatus(value: unknown): VerificationStatus | null {
  return typeof value === "string" && VERIFICATION_STATUSES.includes(value) ? (value as VerificationStatus) : null;
}

/**
 * Menyusun lima langkah "Siapkan toko" dari data toko.
 * @param data keadaan toko saat ini
 * @returns langkah verifikasi, pengaturan, menu, rekening, dan buka dapur
 */
export function setupSteps(data: SetupData): SetupStep[] {
  return [
    { id: "verification", done: data.verification === null ? null : data.verification === "verified" },
    { id: "settings", done: data.hasPickupPoints },
    { id: "menu", done: data.hasMenus },
    { id: "bankAccount", done: data.hasBankAccount },
    { id: "store", done: data.storeOpen },
  ];
}

/**
 * Menghitung langkah yang sudah selesai.
 * @param steps langkah dari setupSteps
 * @returns jumlah langkah dengan `done` bernilai true
 */
export const countDoneSteps = (steps: SetupStep[]) => steps.filter((step) => step.done === true).length;

/**
 * Memeriksa langkah wajib untuk menerima pesanan pertama: titik temu, menu, dan dapur buka. Verifikasi dan rekening
 * tidak wajib di sini karena penjual tidak bisa menyelesaikannya sendiri atau tidak butuh untuk pesanan tunai.
 * @param steps langkah dari setupSteps
 * @returns true bila ketiga langkah wajib selesai
 */
export const requiredStepsDone = (steps: SetupStep[]) =>
  steps
    .filter((step) => step.id === "settings" || step.id === "menu" || step.id === "store")
    .every((step) => step.done);

/** Catatan panduan per akun. `v` = versi bentuk data, agar perubahan bentuk nanti bisa dikenali. */
export type OnboardingState = { v: 1; welcomeSeen?: true; toursSeen?: string[]; checklistClosed?: true };

const EMPTY_STATE: OnboardingState = { v: 1 };

/**
 * Nama kunci localStorage untuk satu akun.
 * @param userId id pengguna penjual
 * @returns kunci `kk-panduan:<id>`
 */
export const onboardingKey = (userId: string) => `kk-panduan:${userId}`;

/**
 * Membaca teks mentah catatan panduan. Teks (bukan objek) dipakai sebagai nilai useSyncExternalStore agar stabil.
 * @param userId id pengguna penjual
 * @returns teks tersimpan, atau "" bila kosong atau localStorage tidak bisa dibaca
 */
export function readOnboardingRaw(userId: string): string {
  try {
    return localStorage.getItem(onboardingKey(userId)) ?? "";
  } catch {
    return "";
  }
}

/**
 * Mengurai catatan panduan. Isi rusak atau versi lain dianggap kosong, jadi panduan muncul lagi, bukan galat.
 * @param raw teks dari readOnboardingRaw
 * @returns catatan panduan yang sudah diperiksa
 */
export function parseOnboarding(raw: string): OnboardingState {
  try {
    const parsed: unknown = JSON.parse(raw || "null");
    if (!parsed || typeof parsed !== "object" || (parsed as { v?: unknown }).v !== 1) return EMPTY_STATE;
    const stored = parsed as Record<string, unknown>;
    return {
      v: 1,
      ...(stored.welcomeSeen === true && { welcomeSeen: true as const }),
      ...(Array.isArray(stored.toursSeen) && {
        toursSeen: stored.toursSeen.filter((tour): tour is string => typeof tour === "string"),
      }),
      ...(stored.checklistClosed === true && { checklistClosed: true as const }),
    };
  } catch {
    return EMPTY_STATE;
  }
}

/**
 * Menyimpan catatan panduan. Bila localStorage diblokir (mode privat), catatan tidak tersimpan dan panduan muncul
 * lagi lain kali; itu lebih baik daripada galat.
 * @param userId id pengguna penjual
 * @param state catatan baru
 */
export function saveOnboarding(userId: string, state: OnboardingState) {
  try {
    localStorage.setItem(onboardingKey(userId), JSON.stringify(state));
  } catch {
    // Sengaja diabaikan, lihat keterangan di atas.
  }
}
