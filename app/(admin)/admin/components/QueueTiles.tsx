// Komponen QueueTiles: bagian "Perlu tindakan" di halaman /admin (Dashboard), kartu shadcn berisi daftar antrean yang
// menunggu admin; tiap baris menaut ke halaman antreannya dengan filter bawaannya.
// Server component: hanya menampilkan data yang dikirim halaman (GET /admin/queues).
import Link from "next/link";
import { BadgeCheck, Banknote, ChevronRight, LifeBuoy, MessageCircle, ShieldCheck } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { focusRing } from "@/app/components/ui/cx";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/app/components/shadcn/card";
import type { AdminQueues } from "@/types/admin";

// Gaya tautan pembungkus ubin (dengan cincin fokus keyboard), sama dengan ubin penjual di SummaryCards.

/**
 * Ubin "Perlu tindakan": hitungan antrean dengan tautan ke halaman antreannya. Ikon sama dengan menunya di nav.ts.
 * Ubin bernilai null (Pencairan untuk admin bukan super) dibuang; ubin bernilai 0 tetap tampil.
 * @param props.queues hitungan antrean dari backend, atau null bila gagal dimuat
 * @returns section berjudul "Perlu tindakan"
 */
export function QueueTiles({ queues }: { queues: AdminQueues | null }) {
  const tiles: { label: string; href: string; icon: LucideIcon; value: number | null; hint?: string }[] = queues
    ? [
        {
          label: "Verifikasi penjual",
          href: "/admin/verifikasi",
          icon: ShieldCheck,
          value: queues.merchants_pending,
        },
        {
          label: "Tiket menunggu balasan",
          href: "/admin/tiket?status=open",
          icon: LifeBuoy,
          value: queues.tickets_open,
        },
        {
          label: "Laporan chat belum dibuka",
          href: "/admin/chat-dilaporkan",
          icon: MessageCircle,
          value: queues.chats_reported,
        },
        {
          label: "Pencairan",
          href: "/admin/pencairan",
          icon: Banknote,
          // Kedua angka uang null bersamaan bila admin bukan super.
          value: queues.payouts_pending === null ? null : queues.payouts_pending + (queues.refunds_pending ?? 0),
          hint: `${queues.payouts_pending} toko siap dicairkan · ${queues.refunds_pending ?? 0} refund menunggu`,
        },
        {
          label: "Hasil AI menunggu",
          href: "/admin/hasil-ai?status=menunggu",
          icon: BadgeCheck,
          value: queues.ai_results_pending,
        },
      ]
    : [];
  const shown = tiles.filter((tile) => tile.value !== null);
  const total = shown.reduce((sum, tile) => sum + (tile.value ?? 0), 0);
  return (
    <section aria-label="Perlu tindakan">
      <Card>
        <CardHeader className="border-b">
          <CardTitle>
            <h2>Perlu tindakan</h2>
          </CardTitle>
          <CardDescription>{queues ? `${total} item menunggu admin` : "Antrean belum bisa dimuat."}</CardDescription>
        </CardHeader>
        {queues && (
          <CardContent className="px-0">
            <ul className="divide-y">
              {shown.map(({ label, href, icon: Icon, value, hint }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className={`flex min-h-12 items-center gap-3 px-4 text-sm hover:bg-subtle ${focusRing}`}
                  >
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary-soft text-primary">
                      <Icon aria-hidden className="size-4" />
                    </span>
                    <span className="flex flex-1 flex-col py-2">
                      <span className="font-medium">{label}</span>
                      {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
                    </span>
                    <span
                      className={`rounded-md px-2 py-0.5 font-mono text-xs font-semibold ${value ? "bg-primary-soft text-primary" : "bg-subtle text-muted-foreground"}`}
                    >
                      {value}
                    </span>
                    <ChevronRight aria-hidden className="size-4 text-muted-foreground" />
                  </Link>
                </li>
              ))}
            </ul>
          </CardContent>
        )}
      </Card>
    </section>
  );
}
