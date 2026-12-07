// Komponen SetupChecklist: kartu "Siapkan toko" untuk penjual baru. Dipakai DashboardLive selama ada langkah yang
// belum selesai, dan sekali lagi saat semua selesai sampai penjual menutupnya.
import Link from "next/link";
import type { ReactNode } from "react";
import { Check, X } from "lucide-react";
import { Button } from "@/app/components/ui/Button";
import { IconButton } from "@/app/components/ui/IconButton";
import { cx, focusRing } from "@/app/components/ui/cx";
import { countDoneSteps, type SetupStep, type SetupStepId } from "@/lib/onboarding";
import type { VerificationStatus } from "@/types/admin";

type Props = {
  /** Langkah dari setupSteps (lib/onboarding.ts). */
  steps: SetupStep[];
  /** Status pemeriksaan admin, null bila tidak diketahui. */
  verification: VerificationStatus | null;
  /** Membuka dapur. */
  onOpenStore: () => void;
  /** Permintaan buka dapur sedang berjalan. */
  opening?: boolean;
  /** Menutup kartu; tombol tutup hanya tampil saat semua langkah selesai. */
  onClose?: () => void;
};

const LINK_CLASS = cx(
  "inline-flex min-h-11 items-center font-medium text-primary underline-offset-4 hover:underline",
  focusRing,
);
const TEXT_CLASS = "inline-flex min-h-11 items-center font-medium text-ink";

const VERIFICATION_LABELS: Record<VerificationStatus, string> = {
  pending: "Menunggu pemeriksaan admin",
  needs_fix: "Admin meminta perbaikan",
  suspended: "Toko ditangguhkan",
  verified: "Terverifikasi admin",
};

/** Isi satu langkah: tautan ke halaman yang perlu diisi, tombol buka dapur, atau teks status. */
function stepContent(id: SetupStepId, done: boolean | null, props: Props): ReactNode {
  switch (id) {
    case "verification":
      return props.verification === "needs_fix" ? (
        <Link href="/pengaturan" className={LINK_CLASS}>
          {VERIFICATION_LABELS.needs_fix}
        </Link>
      ) : (
        <span className={TEXT_CLASS}>
          {props.verification ? VERIFICATION_LABELS[props.verification] : "Verifikasi admin"}
        </span>
      );
    case "settings":
      return (
        <Link href="/pengaturan?lengkapi=titik-temu" className={LINK_CLASS}>
          Lengkapi pengaturan
        </Link>
      );
    case "menu":
      return (
        <Link href="/menu/baru" className={LINK_CLASS}>
          Tambah menu pertama
        </Link>
      );
    case "bankAccount":
      return (
        <Link href="/pengaturan?lengkapi=pembayaran" className={LINK_CLASS}>
          Isi rekening pencairan
        </Link>
      );
    case "store":
      return done ? (
        <span className={TEXT_CLASS}>Buka dapur</span>
      ) : (
        <Button variant="secondary" loading={props.opening} onClick={props.onOpenStore}>
          Buka dapur
        </Button>
      );
  }
}

/** Keterangan di kanan langkah. */
const stepNote = (id: SetupStepId, done: boolean | null) =>
  done === null
    ? "Belum bisa dicek"
    : done
      ? "Selesai"
      : id === "verification"
        ? "Toko belum tampil ke pembeli"
        : "Belum";

/**
 * Kartu lima langkah persiapan toko dengan bilah kemajuan. Langkah dicentang otomatis dari data, bukan manual.
 * @param props.steps langkah dan status selesainya
 * @param props.verification status pemeriksaan admin (teks langkah pertama)
 * @param props.onOpenStore membuka dapur dari tombol langkah terakhir
 * @param props.opening tombol buka dapur sedang memuat
 * @param props.onClose menutup kartu setelah semua langkah selesai
 * @returns elemen `section`
 */
export function SetupChecklist(props: Props) {
  const { steps, onClose } = props;
  const doneCount = countDoneSteps(steps);
  const allDone = doneCount === steps.length;
  return (
    <section aria-labelledby="judul-siapkan" className="rounded-lg border border-line bg-surface p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 id="judul-siapkan" className="text-lg font-semibold text-ink">
            Siapkan toko
          </h2>
          <p className="text-sm text-ink-muted">
            {allDone ? "Toko siap menerima pesanan." : "Selesaikan langkah ini agar pembeli bisa mulai memesan."}
          </p>
        </div>
        {allDone && onClose && (
          <IconButton icon={X} label="Tutup kartu Siapkan toko" onClick={onClose} className="-mr-2 -mt-2" />
        )}
      </div>
      <div className="mt-3 flex items-center gap-3">
        <div
          role="progressbar"
          aria-label="Langkah selesai"
          aria-valuemin={0}
          aria-valuemax={steps.length}
          aria-valuenow={doneCount}
          className="h-2 flex-1 overflow-hidden rounded-full bg-subtle"
        >
          <div
            className="h-full origin-left rounded-full bg-success transition-transform duration-500 ease-out motion-reduce:transition-none"
            style={{ transform: `scaleX(${doneCount / steps.length})` }}
          />
        </div>
        <span className="shrink-0 text-sm font-medium text-ink-muted">
          {doneCount} dari {steps.length} selesai
        </span>
      </div>
      <ol className="mt-3 flex flex-col gap-1">
        {steps.map((step, i) => (
          <li
            key={step.id}
            data-langkah={step.id}
            data-selesai={String(step.done === true)}
            className="flex flex-wrap items-center gap-x-3"
          >
            <span
              aria-hidden
              className={cx(
                "inline-flex size-7 shrink-0 items-center justify-center rounded-full text-sm font-semibold",
                step.done ? "bg-success-bg text-success" : "bg-subtle text-ink",
              )}
            >
              {step.done ? <Check className="size-4" /> : i + 1}
            </span>
            {stepContent(step.id, step.done, props)}
            <span className="text-sm text-ink-muted">{stepNote(step.id, step.done)}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
