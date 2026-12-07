// Isi tur sorotan panduan penjual baru: tur dashboard dan tur singkat di halaman Menu baru, Pengaturan, dan Laporan.
// Tiap langkah menunjuk elemen lewat selektor CSS. Selektor memakai atribut yang sudah ada (id bagian, aria-label)
// atau atribut `data-tour` khusus; lib/tour.test.ts memastikan semuanya masih ada di kode halaman.

/** Satu langkah tur: elemen yang disorot dan isi kotak keterangannya. */
export type TourStep = { target: string; title: string; body: string };

/** Halaman yang punya tur. */
export type TourId = "dashboard" | "menu-baru" | "pengaturan" | "laporan";

/** Tur untuk satu halaman (path persis, tanpa query). */
export type TourDefinition = { id: TourId; path: string; steps: TourStep[] };

/** Semua tur. Isi hanya menyebut fitur yang benar-benar ada di halaman itu. */
export const TOURS: TourDefinition[] = [
  {
    id: "dashboard",
    path: "/dashboard",
    steps: [
      {
        target: 'nav[aria-label="Menu utama"]',
        title: "Menu utama",
        body: "Pindah ke Menu, Pesanan, Laporan, dan Pengaturan dari sini.",
      },
      {
        target: '[data-tour="store-status"]',
        title: "Status dapur",
        body: "Buka dapur saat siap menerima pesanan. Selama tutup, pembeli tidak bisa memesan.",
      },
      {
        target: 'section[aria-label="Antrean pesanan"]',
        title: "Antrean pesanan",
        body: "Pesanan baru masuk ke tab Perlu tindakan. Terima, masak, lalu tandai siap diambil.",
      },
      {
        target: "#panel-kuota",
        title: "Kuota hari ini",
        body: "Atur sisa porsi tiap menu. Begitu kuota habis, menu tidak bisa dipesan lagi.",
      },
      {
        target: 'section[aria-labelledby="judul-siapkan"]',
        title: "Siapkan toko",
        body: "Langkah yang belum selesai ada di sini dan tercentang sendiri begitu beres.",
      },
    ],
  },
  {
    id: "menu-baru",
    path: "/menu/baru",
    steps: [
      {
        target: 'section[aria-label="Foto"]',
        title: "Foto menu",
        body: "Foto dari ponsel langsung diperkecil sebelum diunggah, jadi tidak perlu diedit dulu.",
      },
      {
        target: 'section[aria-label="Harga"]',
        title: "HPP dan harga jual",
        body: "Isi modal per porsi dan harga jual. Laba dan margin dihitung otomatis.",
      },
      {
        target: 'section[aria-label="Stok & waktu"]',
        title: "Kuota harian",
        body: "Jumlah porsi yang bisa dipesan per hari. Pesanan berhenti saat kuota habis.",
      },
      {
        target: '[data-tour="save-menu"]',
        title: "Simpan menu",
        body: "Menu yang aktif langsung tampil ke pembeli bila toko sudah terverifikasi.",
      },
    ],
  },
  {
    id: "pengaturan",
    path: "/pengaturan",
    steps: [
      { target: "#titik-temu", title: "Titik temu", body: "Pilih tempat pembeli mengambil pesanan." },
      {
        target: "#operasional",
        title: "Jam buka",
        body: "Atur jam buka dan berapa lama pesanan baru ditahan menunggu konfirmasi atau pembayaran.",
      },
      {
        target: "#pembayaran",
        title: "Rekening pencairan",
        body: "Isi rekening agar bagian toko dari pembayaran non-tunai bisa ditransfer admin.",
      },
    ],
  },
  {
    id: "laporan",
    path: "/laporan",
    steps: [
      {
        target: '[data-tour="report-range"]',
        title: "Rentang tanggal",
        body: "Pilih hari atau rentang yang ingin dilihat.",
      },
      {
        target: '[data-tour="report-kpis"]',
        title: "Ringkasan",
        body: "Omzet, modal bahan, dan laba bersih untuk rentang yang dipilih.",
      },
      {
        target: '[data-tour="report-csv"]',
        title: "Unduh CSV",
        body: "Simpan buku transaksi sebagai berkas CSV untuk pembukuan.",
      },
    ],
  },
];

/**
 * Mencari tur untuk halaman yang sedang dibuka.
 * @param path path dari usePathname
 * @returns definisi tur, atau null bila halaman itu tidak punya tur
 */
export const tourForPath = (path: string | null) => TOURS.find((tour) => tour.path === path) ?? null;

/**
 * Tur sorotan hanya untuk layar minimal 768 px. Di ponsel kotak keterangan menutupi elemen yang disorot, jadi
 * penjual cukup mendapat dialog sambutan dan kartu "Siapkan toko".
 * @returns true bila layar cukup lebar
 */
export const canShowTour = () =>
  typeof window.matchMedia === "function" && window.matchMedia("(min-width: 768px)").matches;
