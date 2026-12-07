// Komponen OnboardingProvider: panduan penjual baru untuk semua halaman penjual. Menyimpan catatan panduan per akun,
// menampilkan dialog sambutan, dan memulai tur sorotan. Dipasang di layout app/(dashboard).
// "use client": komponen ini berjalan di peramban (client component) karena memakai state, localStorage, dan event.
"use client";

import { createContext, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Gauge, ListChecks, Wallet, type LucideIcon } from "lucide-react";
import { Button } from "@/app/components/ui/Button";
import { Dialog } from "@/app/components/ui/Dialog";
import { cx } from "@/app/components/ui/cx";
import { parseOnboarding, readOnboardingRaw, saveOnboarding } from "@/lib/onboarding";
import type { OnboardingState } from "@/lib/onboarding";
import { canShowTour, tourForPath, type TourDefinition } from "@/lib/tour";

/** Isi dialog sambutan. Hanya menyebut fitur yang benar-benar ada. */
const WELCOME_SLIDES: { icon: LucideIcon; title: string; body: string }[] = [
  {
    icon: Gauge,
    title: "Atur porsi tiap hari",
    body: "Isi kuota porsi tiap menu untuk hari ini. Saat pembeli checkout, porsinya ditahan sementara, jadi pesanan tidak melebihi jumlah yang Anda masak.",
  },
  {
    icon: ListChecks,
    title: "Pesanan masuk ke antrean",
    body: "Pesanan dari aplikasi dan QR meja muncul sendiri di dashboard. Terima, masak, lalu tandai siap diambil. Ada jeda 5 detik untuk membatalkan salah ketuk.",
  },
  {
    icon: Wallet,
    title: "Uang non-tunai dicairkan ke rekening",
    body: "Pembayaran Virtual Account dan online masuk lewat Midtrans. Setelah pesanan selesai, admin mentransfer bagian toko ke rekening yang Anda isi di Pengaturan.",
  },
];

// Nama event di tab yang sama; event "storage" bawaan browser hanya terkirim ke tab lain.
const CHANGE_EVENT = "kk-panduan-simpan";

type OnboardingContextValue = {
  /** Catatan panduan, atau null sebelum localStorage terbaca (saat render di server). */
  state: OnboardingState | null;
  /** Mengubah catatan panduan dan memberi tahu semua pembaca. */
  update: (change: (state: OnboardingState) => OnboardingState) => void;
  /** Membuka dialog sambutan dari slide pertama. */
  openWelcome: () => void;
  /** Tombol Panduan di menu akun: tur halaman ini bila ada, selain itu dialog sambutan. */
  start: () => void;
};

const OnboardingContext = createContext<OnboardingContextValue | null>(null);

/**
 * Membaca panduan penjual baru.
 * @returns nilai panduan, atau null di luar panel penjual (mis. panel admin), sehingga tombol Panduan tidak tampil
 */
export const useOnboarding = () => useContext(OnboardingContext);

/** Langganan perubahan catatan panduan, dari tab ini (CHANGE_EVENT) maupun tab lain (storage). */
function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

/**
 * Menyediakan panduan untuk halaman penjual dan merender dialog sambutan.
 * @param props.userId id pengguna penjual (kunci catatan di localStorage)
 * @param props.children isi layout penjual
 * @returns provider berisi halaman dan dialog sambutan
 */
export function OnboardingProvider({ userId, children }: { userId: string; children: ReactNode }) {
  // 1. Baca catatan sebagai teks mentah (stabil antar-render). Di server nilainya null, jadi HTML server dan hasil
  // hidrasi sama, lalu catatan terbaca setelah halaman tampil di peramban.
  const raw = useSyncExternalStore(
    subscribe,
    () => readOnboardingRaw(userId),
    () => null,
  );
  const state = useMemo(() => (raw === null ? null : parseOnboarding(raw)), [raw]);
  const update = (change: (state: OnboardingState) => OnboardingState) => {
    saveOnboarding(userId, change(parseOnboarding(readOnboardingRaw(userId))));
    window.dispatchEvent(new Event(CHANGE_EVENT));
  };

  // 2. Dialog sambutan. Lewati, Esc, dan Mengerti sama-sama menandai sambutan sudah dilihat.
  const [welcomeOpen, setWelcomeOpen] = useState(false);
  const [slideIndex, setSlideIndex] = useState(0);
  const openWelcome = () => {
    setSlideIndex(0);
    setWelcomeOpen(true);
  };
  const closeWelcome = () => {
    setWelcomeOpen(false);
    update((current) => ({ ...current, welcomeSeen: true }));
  };

  // 3. Tur halaman ini. Selesai atau ditutup di tengah jalan sama-sama dicatat, supaya tidak muncul berulang.
  const tour = tourForPath(usePathname());
  const startTour = (definition: TourDefinition) => {
    if (!canShowTour()) return;
    void import("./run-tour").then(({ runTour }) =>
      runTour(definition.steps, () =>
        update((current) => ({ ...current, toursSeen: [...new Set([...(current.toursSeen ?? []), definition.id])] })),
      ),
    );
  };
  const start = () => (tour && tour.id !== "dashboard" && canShowTour() ? startTour(tour) : openWelcome());

  // 4. Tur singkat halaman selain dashboard berjalan sekali, setelah sambutan pernah ditutup (agar dua panduan tidak
  // bertumpuk). Halaman bisa masih menampilkan kerangka memuat, jadi tunggu elemen pertama muncul (paling lama 5 dtk).
  const tourSeen = !!tour && !!state?.toursSeen?.includes(tour.id);
  const pageTourReady = !!state?.welcomeSeen && !!tour && tour.id !== "dashboard" && !tourSeen;
  const startedTourId = useRef<string | null>(null);
  useEffect(() => {
    if (!pageTourReady || !tour || startedTourId.current === tour.id || !canShowTour()) return;
    startedTourId.current = tour.id;
    let attempts = 0;
    const intervalId = window.setInterval(() => {
      const found = tour.steps.some((step) => document.querySelector(step.target));
      if (found || ++attempts > 25) {
        clearInterval(intervalId);
        if (found) startTour(tour);
      }
    }, 200);
    return () => clearInterval(intervalId);
    // startTour dibuat ulang tiap render; efek cukup dipicu saat halaman atau catatan berubah.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pageTourReady, tour]);

  const slide = WELCOME_SLIDES[slideIndex];
  const isLastSlide = slideIndex === WELCOME_SLIDES.length - 1;
  const canStartDashboardTour = isLastSlide && tour?.id === "dashboard" && canShowTour();

  return (
    <OnboardingContext.Provider value={{ state, update, openWelcome, start }}>
      {children}
      <Dialog open={welcomeOpen} onClose={closeWelcome} title="Selamat datang di KateringKita">
        <div aria-live="polite" className="flex flex-col gap-3">
          <span className="flex size-12 items-center justify-center rounded-xl bg-primary-soft text-primary">
            <slide.icon aria-hidden className="size-6" />
          </span>
          <h3 className="font-display text-lg font-bold">{slide.title}</h3>
          <p className="text-ink-muted">{slide.body}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <p className="mr-auto flex items-center gap-1.5 text-sm text-ink-muted">
            <span className="sr-only">
              Langkah {slideIndex + 1} dari {WELCOME_SLIDES.length}
            </span>
            {WELCOME_SLIDES.map((item, i) => (
              <span
                key={item.title}
                aria-hidden
                className={cx("size-2 rounded-full", i === slideIndex ? "bg-primary" : "bg-line-strong")}
              />
            ))}
          </p>
          {!isLastSlide && (
            <Button variant="ghost" onClick={closeWelcome}>
              Lewati
            </Button>
          )}
          {slideIndex > 0 && (
            <Button variant="secondary" onClick={() => setSlideIndex(slideIndex - 1)}>
              Kembali
            </Button>
          )}
          {canStartDashboardTour ? (
            <Button
              onClick={() => {
                closeWelcome();
                requestAnimationFrame(() => startTour(tour));
              }}
            >
              Mulai tur
            </Button>
          ) : isLastSlide ? (
            <Button onClick={closeWelcome}>Mengerti</Button>
          ) : (
            <Button onClick={() => setSlideIndex(slideIndex + 1)}>Berikutnya</Button>
          )}
        </div>
      </Dialog>
    </OnboardingContext.Provider>
  );
}
