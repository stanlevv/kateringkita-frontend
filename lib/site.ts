// Data situs untuk metadata halaman, robots.txt, sitemap, dan JSON-LD (informasi untuk mesin pencari).

/** Alamat utama situs dari env SITE_URL, tanpa garis miring di akhir. */
export const SITE_URL = (process.env.SITE_URL || "https://ketringkita.edufin.app").replace(/\/+$/, "");
/** Nama situs. */
export const SITE_NAME = "KateringKita";
/** Judul bawaan halaman. */
export const SITE_TITLE = "KateringKita (KetringKita) — Pre-order Katering Kampus UB Malang";
/** Ejaan lain nama merek yang diketik orang di mesin pencari; dipakai sebagai alternateName di JSON-LD. */
export const SITE_ALT_NAMES = ["KetringKita", "Ketring Kita", "Katering Kita", "KateringKita Edufin"];
/** Profil resmi merek di luar situs (Google Business Profile, Instagram); dipakai sebagai sameAs di JSON-LD. */
export const SITE_SAME_AS = [
  "https://maps.google.com/?cid=14636240075037279303",
  "https://www.instagram.com/ketringkita.edufin.app/",
];
/** Deskripsi bawaan halaman untuk mesin pencari. */
export const SITE_DESCRIPTION =
  "Terima pre-order makanan dari mahasiswa, atur kuota porsi, dan pantau penjualan dari satu dashboard. Untuk penjual katering di sekitar UB Malang.";

/** Rute yang perlu login (sama dengan daftar di proxy.ts); tidak perlu dirayapi mesin pencari. */
export const PRIVATE_PATHS = [
  "/dashboard",
  "/menu",
  "/pesanan",
  "/laporan",
  "/promo",
  "/ulasan",
  "/pengaturan",
  "/template-wa",
  "/copilot",
  "/pratinjau",
  "/admin",
  "/api/",
];

/** Alamat aplikasi pembeli dari env BUYER_APP_URL (tanpa garis miring di akhir); kosong = tombol "Pesan lewat aplikasi" disembunyikan. */
export const BUYER_APP_URL: string | null = process.env.BUYER_APP_URL?.replace(/\/+$/, "") || null;
