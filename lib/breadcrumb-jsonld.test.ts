// Test breadcrumbJsonLd: beranda selalu langkah pertama, posisi berurutan, URL absolut.
import { describe, expect, it } from "vitest";
import { SITE_URL } from "@/lib/site";
import { breadcrumbJsonLd } from "./breadcrumb-jsonld";

describe("breadcrumbJsonLd", () => {
  it("beranda di posisi 1, lalu jalur halaman dengan URL absolut", () => {
    expect(
      breadcrumbJsonLd([
        { name: "Katering", path: "/toko" },
        { name: "Dapur Ani", path: "/toko/ani" },
      ]),
    ).toEqual({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "KateringKita", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: "Katering", item: `${SITE_URL}/toko` },
        { "@type": "ListItem", position: 3, name: "Dapur Ani", item: `${SITE_URL}/toko/ani` },
      ],
    });
  });
});
