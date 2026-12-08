// Komponen SummaryCards: isi halaman /admin (Dashboard) gaya shadcn (Opsi A FigCraft "30 Usulan"): empat kartu KPI
// (pesanan hari ini per status, omzet, pesanan tertahan, penjual per status yang menaut ke daftar terkait), lalu
// antrean "Perlu tindakan" (dikirim halaman lewat `queue`) di samping tabel aksi admin terakhir.
// Server component: hanya menampilkan data yang dikirim halaman.
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { buttonVariants } from "@/app/components/shadcn/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/app/components/shadcn/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/app/components/shadcn/table";
import { focusRing } from "@/app/components/ui/cx";
import { actionLabel, targetLabel } from "@/services/admin-log.service";
import type { AdminSummary, AdminOrderStatus } from "@/types/admin";
import { formatTime, formatRupiah, formatDate } from "@/lib/format";
import { statusView, type DisplayStatus } from "@/lib/order-status";

// Status pesanan backend dipetakan ke status tampilan bersama (label sama dengan layar pesanan).
const ORDER_STATUSES: [AdminOrderStatus, DisplayStatus][] = [
  ["holding", "menunggu-konfirmasi"],
  ["confirmed", "confirmed"],
  ["cooking", "cooking"],
  ["ready", "ready"],
  ["completed", "completed"],
  ["cancelled", "cancelled"],
  ["expired", "expired"],
];

// Jumlah penjual per status; tiap baris menaut ke daftar yang sudah tersaring. Antrean "menunggu" ada di Perlu tindakan.
const MERCHANT_LINKS: { key: keyof AdminSummary["merchants"]; label: string; href: string }[] = [
  { key: "needs_fix", label: "Perlu perbaikan", href: "/admin/verifikasi" },
  { key: "verified", label: "Aktif", href: "/admin/penjual?status=verified" },
  { key: "suspended", label: "Ditangguhkan", href: "/admin/penjual?status=suspended" },
  { key: "open_now", label: "Buka sekarang", href: "/admin/penjual?status=verified&open=1" },
];

/** Kartu KPI: label kecil, angka besar, dan isi tambahan di bawahnya. */
function Kpi({ label, value, children }: { label: string; value: React.ReactNode; children?: React.ReactNode }) {
  return (
    <Card size="sm">
      <CardContent className="flex flex-col gap-1.5">
        <span className="text-sm text-muted-foreground">{label}</span>
        <span className="font-mono text-2xl font-semibold tracking-tight">{value}</span>
        {children}
      </CardContent>
    </Card>
  );
}

/**
 * Isi Dashboard admin hari ini (WIB).
 * @param props.data ringkasan dari backend (GET /admin/summary)
 * @param props.queue bagian "Perlu tindakan" (QueueTiles), ditaruh di kiri tabel log
 * @returns baris KPI lalu baris antrean + aksi admin terakhir
 */
export function SummaryCards({ data, queue }: { data: AdminSummary; queue?: React.ReactNode }) {
  const totalOrders = ORDER_STATUSES.reduce((sum, [key]) => sum + data.orders_today[key], 0);
  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <section aria-label="Pesanan hari ini">
          <Kpi label="Pesanan hari ini" value={totalOrders}>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-0.5 text-xs text-muted-foreground">
              {ORDER_STATUSES.map(([key, displayStatus]) => (
                <li key={key} className="flex justify-between gap-2">
                  <span>{statusView[displayStatus].label}</span>
                  <span className="font-mono text-ink">{data.orders_today[key]}</span>
                </li>
              ))}
            </ul>
          </Kpi>
        </section>
        <Kpi label="Omzet hari ini" value={formatRupiah(data.revenue_today)}>
          <span className="text-xs text-muted-foreground">Pesanan selesai dari semua toko</span>
        </Kpi>
        <Card size="sm">
          <CardContent className="flex flex-col gap-1.5">
            <span className="text-sm text-muted-foreground">Pesanan tertahan</span>
            <span className="font-mono text-2xl font-semibold tracking-tight">{data.holding_expiring_soon}</span>
            <span className="text-xs text-muted-foreground">Segera kedaluwarsa, kurang dari 1 menit lagi</span>
          </CardContent>
        </Card>
        <section aria-label="Penjual">
          <Kpi label="Penjual aktif" value={data.merchants.verified}>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-0.5 text-xs">
              {MERCHANT_LINKS.map(({ key, label, href }) => (
                <li key={key}>
                  <Link
                    href={href}
                    className={`flex justify-between gap-2 rounded text-muted-foreground hover:text-ink ${focusRing}`}
                  >
                    <span>{label}</span>
                    <span className="font-mono text-ink">{data.merchants[key]}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </Kpi>
        </section>
      </div>

      <div className="grid gap-6 lg:grid-cols-[420px_minmax(0,1fr)]">
        {queue && <div>{queue}</div>}
        <section aria-label="Aksi admin terakhir" className={queue ? "" : "lg:col-span-2"}>
          <Card>
            <CardHeader>
              <CardTitle>Aksi admin terakhir</CardTitle>
              <CardDescription>{data.recent_logs.length} aksi terbaru</CardDescription>
              <CardAction>
                <Link href="/admin/log" className={buttonVariants({ variant: "outline", size: "sm" })}>
                  Lihat semua log
                  <ChevronRight aria-hidden />
                </Link>
              </CardAction>
            </CardHeader>
            <CardContent>
              {data.recent_logs.length === 0 ? (
                <p className="text-muted-foreground">Belum ada aksi admin.</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Waktu (WIB)</TableHead>
                      <TableHead>Admin</TableHead>
                      <TableHead>Aksi</TableHead>
                      <TableHead>Target</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.recent_logs.map((log) => (
                      <TableRow key={log.id}>
                        <TableCell className="font-mono text-muted-foreground">
                          {formatDate(log.created_at)}, {formatTime(log.created_at)}
                        </TableCell>
                        <TableCell>{log.admin_name}</TableCell>
                        <TableCell>{actionLabel(log.action)}</TableCell>
                        <TableCell className="font-medium">{targetLabel(log.target_type, log.target_id)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
}
