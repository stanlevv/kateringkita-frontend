// Logo dan nama KateringKita. Dipakai Sidebar dan halaman login, daftar, lupa sandi.
import { cx } from "@/app/components/ui/cx";

/**
 * Logo tudung saji sebagai SVG: kubah, knob, dan alas memakai currentColor; garis kilau di kubah memakai warna
 * accent supaya tampak seperti lubang ke latar oranye di belakangnya. Sama dengan app/icon.svg.
 * @param props.className kelas ukuran/warna
 * @returns elemen `svg`
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" aria-hidden className={className}>
      <path d="M14 41A18 18 0 0 1 50 41z" fill="currentColor" />
      <path d="M22 36A11 11 0 0 1 30 27" stroke="var(--color-accent)" strokeWidth="3" strokeLinecap="round" />
      <circle cx="32" cy="20" r="3.2" fill="currentColor" />
      <rect x="10" y="43" width="44" height="4.5" rx="2.25" fill="currentColor" />
    </svg>
  );
}

/**
 * Logo + tulisan KateringKita.
 * @param props.rail di rail sidebar: tulisan hanya tampil saat sidebar lebar. Rail = sidebar sempit berisi ikon saja
 * (tablet 768–1279 px). `sb-lebar:` = varian Tailwind yang aktif saat sidebar lebar.
 * @returns elemen `div`
 */
export function Brand({ rail = false }: { rail?: boolean }) {
  return (
    <div className={cx("flex items-center gap-2", rail && "justify-center sb-lebar:justify-start")}>
      <span className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-linear-to-br from-accent to-accent-light text-surface shadow-[0_6px_14px_-6px_rgb(255_107_53/.7)]">
        <LogoMark className="size-6" />
      </span>
      <span
        className={cx("font-display text-lg font-extrabold tracking-tight text-ink", rail && "hidden sb-lebar:inline")}
      >
        Katering<span className="text-primary">Kita</span>
      </span>
    </div>
  );
}
