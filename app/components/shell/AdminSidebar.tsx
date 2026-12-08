"use client";
// Sidebar dan header panel admin versi shadcn/ui (usulan Opsi A di FigCraft "30 Usulan"): sidebar inset yang bisa
// diciutkan menjadi ikon, berubah menjadi laci di ponsel. Dipakai app/(admin)/admin/layout.tsx.
// Menu, penyaringan per tingkat admin, dan lencana antrean sama dengan NavList (sumber: ADMIN_NAV).
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarTrigger,
} from "@/app/components/shadcn/sidebar";
import { Separator } from "@/app/components/shadcn/separator";
import { canAccessPage } from "@/lib/admin-level";
import type { AdminQueues } from "@/types/admin";
import { AccountMenu } from "./AccountMenu";
import { LogoMark } from "./Brand";
import { BADGE_SR_LABEL } from "./NavList";
import { ADMIN_NAV, type NavItem } from "./nav";

type QueueKey = Exclude<NavItem["badge"], boolean | "notifications" | "chats" | undefined>;

/** Menu admin yang boleh dibuka tingkat ini; kelompok yang kosong dibuang. */
const navFor = (level: unknown) =>
  ADMIN_NAV.map((g) => ({ ...g, items: g.items.filter((i) => canAccessPage(level, i.href)) })).filter(
    (g) => g.items.length > 0,
  );

/** Menu aktif: URL sama, atau sub-halamannya bila menu tidak `exact`. */
const isActive = (path: string, { href, exact }: NavItem) => path === href || (!exact && path.startsWith(`${href}/`));

/**
 * Sidebar admin: logo, kelompok menu dengan lencana antrean, tooltip label saat diciutkan.
 * @param props.level tingkat admin; menu khusus super disembunyikan untuk tingkat lain
 * @param props.queues hitungan antrean untuk lencana, atau null bila gagal dimuat
 * @returns Sidebar shadcn varian inset
 */
export function AdminSidebar({ level, queues }: { level: unknown; queues: AdminQueues | null }) {
  const path = usePathname();
  const counts: Record<QueueKey, number> = {
    merchants_pending: queues?.merchants_pending ?? 0,
    tickets_open: queues?.tickets_open ?? 0,
    chats_reported: queues?.chats_reported ?? 0,
    ai_results_pending: queues?.ai_results_pending ?? 0,
    payouts: (queues?.payouts_pending ?? 0) + (queues?.refunds_pending ?? 0),
  };
  return (
    <Sidebar variant="inset" collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" render={<Link href="/admin" />}>
              {/* Logo dan nama sama dengan Brand di panel penjual. */}
              <span className="flex size-8 shrink-0 items-center justify-center rounded-[10px] bg-linear-to-br from-accent to-accent-light text-surface shadow-[0_6px_14px_-6px_rgb(255_107_53/.7)]">
                <LogoMark className="size-5" />
              </span>
              <span className="font-display text-lg font-extrabold tracking-tight text-ink">
                Katering<span className="text-primary">Kita</span>
              </span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <nav aria-label="Menu utama">
          {navFor(level).map((group) => (
            <SidebarGroup key={group.title || "utama"} className="py-1">
              {group.title && <SidebarGroupLabel>{group.title}</SidebarGroupLabel>}
              <SidebarMenu>
                {group.items.map((item) => {
                  const active = isActive(path, item);
                  const key = typeof item.badge === "string" ? (item.badge as QueueKey) : undefined;
                  const count = key ? counts[key] : 0;
                  const Icon = item.icon;
                  return (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton
                        isActive={active}
                        tooltip={item.label}
                        render={<Link href={item.href} aria-current={active ? "page" : undefined} />}
                      >
                        <Icon aria-hidden />
                        <span>{item.label}</span>
                        {/* Lencana di dalam link supaya jumlahnya ikut dibacakan pembaca layar bersama nama menu. */}
                        {key && count > 0 && (
                          <span className="ml-auto rounded-md bg-subtle px-1.5 font-mono text-xs font-medium text-ink">
                            <span aria-hidden>{count > 99 ? "99+" : count}</span>
                            <span className="sr-only">
                              {count} {BADGE_SR_LABEL[key]}
                            </span>
                          </span>
                        )}
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroup>
          ))}
        </nav>
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  );
}

/**
 * Bilah atas di dalam area inset: tombol ciutkan sidebar, judul menu aktif, dan menu akun.
 * @param props.level tingkat admin, untuk mencari judul menu aktif
 * @param props.userName nama admin untuk menu akun
 * @returns header 56 px
 */
export function AdminHeader({ level, userName }: { level: unknown; userName: string }) {
  const path = usePathname();
  const current = navFor(level)
    .flatMap((g) => g.items)
    .find((i) => isActive(path, i));
  return (
    <header className="flex h-14 shrink-0 items-center gap-2 border-b px-4">
      <SidebarTrigger className="-ml-1" />
      <Separator orientation="vertical" className="mr-2 h-4! self-center!" />
      <p className="flex items-center gap-1.5 text-sm">
        <span className="text-muted-foreground">Admin</span>
        {current && (
          <>
            <ChevronRight aria-hidden className="size-3.5 text-muted-foreground" />
            <span className="font-medium">{current.label}</span>
          </>
        )}
      </p>
      <div className="ml-auto">
        <AccountMenu userName={userName} merchantName="Admin" admin />
      </div>
    </header>
  );
}
