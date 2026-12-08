// Layout panel admin: membungkus /admin dan semua halaman di bawahnya dengan sidebar, header, dan area konten.
// Layout = file khusus Next.js yang membungkus semua halaman di folder ini. Ini server component (tanpa "use client"):
// dijalankan di server, jadi boleh membaca sesi dan cookie langsung.
// Data: sesi admin (requireAdmin di services/auth.service.ts), cookie sidebar_state (milik shadcn Sidebar), dan
// hitungan antrean untuk lencana menu (GET /admin/queues). Layout tidak dijalankan ulang saat navigasi klien, jadi
// angka lencana diperbarui saat muat penuh atau router.refresh() (dipanggil sesudah aksi admin).
// Peran admin: super boleh membuka semua menu; ops dan support tidak melihat menu khusus super (keuangan, pencairan,
// AI, kelola admin, server). Menu disaring di lib/admin-level.ts; backend tetap memeriksa hak akses setiap permintaan.
import type { Metadata } from "next";
import { cookies } from "next/headers";
import { AdminHeader, AdminSidebar } from "@/app/components/shell/AdminSidebar";
import { SidebarInset, SidebarProvider } from "@/app/components/shadcn/sidebar";
import { TooltipProvider } from "@/app/components/shadcn/tooltip";
import { Toaster } from "@/app/components/ui/Toast";
import { getAdminQueues } from "@/services/admin-queue.service";
import { requireAdmin } from "@/services/auth.service";
import { ForcedPasswordChange } from "./components/ForcedPasswordChange";

// metadata = judul tab browser; robots mencegah panel admin muncul di mesin pencari.
export const metadata: Metadata = { title: "Panel admin", robots: { index: false, follow: false } };

/**
 * Membungkus halaman admin dengan sidebar dan header. Berbeda dari panel penjual: tanpa banner "Data contoh" dan tanpa
 * status dapur, karena admin tidak punya toko dan datanya selalu dari backend sungguhan.
 * @param props.children halaman admin yang sedang dibuka
 * Admin dengan sandi sementara tidak memanggil /queues (backend menolak /admin/* sampai sandinya diganti).
 * @returns shell admin; isi halaman diganti ForcedPasswordChange bila admin masih memakai sandi sementara
 */
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const [{ user }, cookieStore] = await Promise.all([requireAdmin(), cookies()]);
  const queues = user.must_change_password ? null : await getAdminQueues();
  return (
    <>
      <a
        href="#konten"
        className="sr-only z-50 rounded-md bg-surface px-4 py-2 font-medium text-primary focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus-visible:ring-2 focus-visible:ring-focus"
      >
        Lewati ke konten
      </a>
      {/* Tampilan shadcn/ui (Opsi A): sidebar inset; .kk-admin membatasi warna border bawaan shadcn ke panel ini. */}
      <TooltipProvider>
        <SidebarProvider
          defaultOpen={cookieStore.get("sidebar_state")?.value !== "false"}
          className="kk-admin text-ink"
        >
          <AdminSidebar level={user.admin_level} queues={queues} />
          <SidebarInset id="konten" tabIndex={-1} className="bg-surface md:peer-data-[variant=inset]:border">
            <AdminHeader level={user.admin_level} userName={String(user.full_name ?? "Admin")} />
            {/* Akun dengan sandi sementara wajib ganti sandi dulu; backend juga menolak /admin/* sampai sandinya diganti */}
            <div className="flex-1 p-4 md:p-6">{user.must_change_password ? <ForcedPasswordChange /> : children}</div>
          </SidebarInset>
        </SidebarProvider>
      </TooltipProvider>
      <Toaster />
    </>
  );
}
