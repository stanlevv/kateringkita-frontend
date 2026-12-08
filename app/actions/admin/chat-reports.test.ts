// Test server action laporan chat (app/actions/admin/chat-reports.ts): menyelesaikan laporan dengan catatan.
// Pemeriksaan sesi dan panggilan ke backend dipalsukan (vi.mock), jadi test berjalan tanpa server.

import { beforeEach, describe, expect, it, vi } from "vitest";

const requireAdmin = vi.fn();
const adminFetch = vi.fn();
vi.mock("@/services/auth.service", () => ({ requireAdmin: (...args: unknown[]) => requireAdmin(...args) }));
vi.mock("@/services/api", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/services/api")>()),
  adminFetch: (...args: unknown[]) => adminFetch(...args),
}));
import { resolveChatReport } from "./chat-reports";

beforeEach(() => {
  requireAdmin.mockReset().mockResolvedValue({});
  adminFetch.mockReset().mockResolvedValue({ ok: true, status: 200, data: { id: 12 } });
});

describe("resolveChatReport", () => {
  it("semua tingkat admin; catatan dipangkas lalu dikirim", async () => {
    expect(await resolveChatReport("12", "  Penjual sudah ditegur.  ")).toEqual({ data: null });
    expect(requireAdmin).toHaveBeenCalledWith();
    expect(adminFetch).toHaveBeenCalledWith("/chat-reports/12/resolve", {
      method: "POST",
      body: JSON.stringify({ note: "Penjual sudah ditegur." }),
    });
  });

  it("catatan kurang dari 5 atau lebih dari 500 karakter -> galat field note tanpa panggilan", async () => {
    for (const note of ["", "abcd", "x".repeat(501), undefined as unknown as string]) {
      const result = await resolveChatReport("12", note);
      expect(result).toMatchObject({ error: { fields: { note: ["Catatan 5–500 karakter."] } } });
    }
    expect(adminFetch).not.toHaveBeenCalled();
  });

  it("id tidak valid -> galat tanpa panggilan", async () => {
    for (const id of ["0", "abc", "12/../x", ""]) {
      expect(await resolveChatReport(id, "Sudah ditegur")).toMatchObject({ error: { code: "VALIDATION_ERROR" } });
    }
    expect(adminFetch).not.toHaveBeenCalled();
  });

  it("409 dari backend diteruskan", async () => {
    adminFetch.mockResolvedValue({
      ok: false,
      status: 409,
      error: { code: "CONFLICT", message: "Laporan ini sudah diselesaikan." },
    });
    expect(await resolveChatReport("12", "Sudah ditegur")).toMatchObject({
      error: { code: "CONFLICT", message: "Laporan ini sudah diselesaikan." },
    });
  });

  it("requireAdmin menolak -> backend tidak dipanggil", async () => {
    requireAdmin.mockRejectedValue(new Error("NEXT_NOT_FOUND"));
    await expect(resolveChatReport("12", "Sudah ditegur")).rejects.toThrow();
    expect(adminFetch).not.toHaveBeenCalled();
  });
});
