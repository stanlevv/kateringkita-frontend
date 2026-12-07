// Pembentuk JSON-LD BreadcrumbList: jalur "KateringKita › Katering › <halaman>" di hasil pencarian.
import { SITE_NAME, SITE_URL } from "@/lib/site";

/**
 * Membuat JSON-LD BreadcrumbList dari beranda ke halaman saat ini.
 * @param trail langkah setelah beranda, berurutan; `path` diawali "/"
 * @returns objek JSON-LD bertipe BreadcrumbList, siap diserialisasi ke tag script
 */
export function breadcrumbJsonLd(trail: { name: string; path: string }[]): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [{ name: SITE_NAME, path: "" }, ...trail].map((step, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: step.name,
      item: `${SITE_URL}${step.path}`,
    })),
  };
}
