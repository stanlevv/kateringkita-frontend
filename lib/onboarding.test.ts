// Test langkah "Siapkan toko" dan catatan panduan per akun di localStorage.
import { beforeEach, describe, expect, it } from "vitest";
import {
  countDoneSteps,
  onboardingKey,
  parseOnboarding,
  parseVerificationStatus,
  readOnboardingRaw,
  requiredStepsDone,
  saveOnboarding,
  setupSteps,
  type SetupData,
} from "./onboarding";

const newMerchant: SetupData = {
  verification: "pending",
  hasPickupPoints: false,
  hasMenus: false,
  hasBankAccount: false,
  storeOpen: false,
};

describe("langkah Siapkan toko", () => {
  it("lima langkah berurutan, semua belum untuk toko baru", () => {
    const steps = setupSteps(newMerchant);
    expect(steps.map((step) => step.id)).toEqual(["verification", "settings", "menu", "bankAccount", "store"]);
    expect(countDoneSteps(steps)).toBe(0);
  });

  it("verifikasi selesai hanya bila verified; status lain belum", () => {
    expect(setupSteps({ ...newMerchant, verification: "verified" })[0].done).toBe(true);
    for (const verification of ["pending", "needs_fix", "suspended"] as const)
      expect(setupSteps({ ...newMerchant, verification })[0].done).toBe(false);
  });

  it("data tidak diketahui -> null, tidak dihitung selesai", () => {
    const steps = setupSteps({ ...newMerchant, verification: null, hasBankAccount: null });
    expect(steps[0].done).toBeNull();
    expect(steps[3].done).toBeNull();
    expect(countDoneSteps(steps)).toBe(0);
  });

  it("langkah wajib = titik temu, menu, dapur buka; verifikasi dan rekening tidak ikut", () => {
    const ready = { ...newMerchant, hasPickupPoints: true, hasMenus: true, storeOpen: true };
    expect(requiredStepsDone(setupSteps(ready))).toBe(true);
    expect(requiredStepsDone(setupSteps({ ...ready, storeOpen: false }))).toBe(false);
  });

  it("status verifikasi dari sesi: nilai tak dikenal -> null", () => {
    expect(parseVerificationStatus("needs_fix")).toBe("needs_fix");
    expect(parseVerificationStatus("rejected")).toBeNull();
    expect(parseVerificationStatus(undefined)).toBeNull();
  });
});

describe("catatan panduan", () => {
  beforeEach(() => localStorage.clear());

  it("disimpan per akun dan dibaca kembali", () => {
    saveOnboarding("7", { v: 1, welcomeSeen: true, toursSeen: ["laporan"] });
    expect(parseOnboarding(readOnboardingRaw("7"))).toEqual({ v: 1, welcomeSeen: true, toursSeen: ["laporan"] });
    expect(readOnboardingRaw("8")).toBe("");
  });

  it("isi rusak, versi lain, atau tipe salah -> dianggap kosong", () => {
    expect(parseOnboarding("{rusak")).toEqual({ v: 1 });
    expect(parseOnboarding('{"v":2,"welcomeSeen":true}')).toEqual({ v: 1 });
    expect(parseOnboarding('{"v":1,"welcomeSeen":"ya","toursSeen":["menu-baru",3]}')).toEqual({
      v: 1,
      toursSeen: ["menu-baru"],
    });
    localStorage.setItem(onboardingKey("9"), "null");
    expect(parseOnboarding(readOnboardingRaw("9"))).toEqual({ v: 1 });
  });
});
