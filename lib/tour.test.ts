// Test isi tur sorotan: setiap elemen yang ditunjuk tur masih ada di kode halaman, dan tur dicari dari path.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { TOURS, tourForPath } from "./tour";

/** Mengumpulkan isi semua berkas .tsx di bawah satu folder. */
function readTsx(folder: string): string {
  return readdirSync(folder)
    .map((name) => {
      const path = join(folder, name);
      if (statSync(path).isDirectory()) return readTsx(path);
      return name.endsWith(".tsx") && !name.endsWith(".test.tsx") ? readFileSync(path, "utf8") : "";
    })
    .join("\n");
}

const source = readTsx(join(process.cwd(), "app"));

/**
 * Bentuk tulisan di kode yang menghasilkan selektor. `section[aria-label="Foto"]` juga dicari sebagai `title="Foto"`,
 * karena FormSection memakai judulnya sebagai aria-label.
 */
function sourceForms(selector: string): string[] {
  const id = selector.match(/^#([\w-]+)$/);
  if (id) return [`id="${id[1]}"`];
  const attribute = selector.match(/\[([\w-]+)="([^"]+)"\]/);
  if (!attribute) return [];
  return [`${attribute[1]}="${attribute[2]}"`, `title="${attribute[2]}"`];
}

describe("tur sorotan", () => {
  it.each(TOURS.flatMap((tour) => tour.steps.map((step) => [tour.id, step.target])))(
    "tur %s: elemen %s ada di kode halaman",
    (_tour, target) => {
      const forms = sourceForms(target);
      expect(forms.length).toBeGreaterThan(0);
      expect(forms.some((form) => source.includes(form))).toBe(true);
    },
  );

  it("tur dicari dari path persis", () => {
    expect(tourForPath("/menu/baru")?.id).toBe("menu-baru");
    expect(tourForPath("/menu")).toBeNull();
    expect(tourForPath(null)).toBeNull();
  });
});
