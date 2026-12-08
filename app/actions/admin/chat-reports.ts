"use server";

// Server action laporan chat: admin menyelesaikan laporan dan pelapor dikabari lewat notifikasi. Semua tingkat admin
// (super, ops, support) boleh.
// "use server" menandai fungsi di file ini sebagai server action: dipanggil dari komponen di browser, tetapi dijalankan di server Next.js.
// Posisi di alur (ubah data): form -> server action (file ini) -> api.ts -> backend. Backend tetap pemeriksa utama izinnya.

import { errorResult, fieldErrorResult } from "@/lib/action-result";
import { RESOLVE_NOTE_MAX, RESOLVE_NOTE_MIN, isValidChatReportId } from "@/services/admin-chat-report.service";
import { adminFetch, toResult } from "@/services/api";
import { requireAdmin } from "@/services/auth.service";
import type { ActionResult } from "@/types/api";

/**
 * Menyelesaikan laporan chat (POST /admin/chat-reports/:id/resolve). Catatan juga dikirim ke pelapor.
 * @param id   nomor laporan dari URL
 * @param note catatan admin, 5–500 karakter setelah dirapikan
 * @returns `{ data: null }` bila berhasil; `{ error }` bila id tidak valid, catatan tidak valid (pesan di field `note`),
 *   atau backend menolak (mis. 409 laporan sudah diselesaikan admin lain)
 */
export async function resolveChatReport(id: string, note: string): Promise<ActionResult<null>> {
  // 1. Wajib admin; id laporan harus valid.
  await requireAdmin();
  if (!isValidChatReportId(id)) return errorResult("VALIDATION_ERROR", "Laporan tidak valid.");
  // 2. Catatan dirapikan dan dicek panjangnya.
  const trimmedNote = typeof note === "string" ? note.trim() : "";
  if (trimmedNote.length < RESOLVE_NOTE_MIN || trimmedNote.length > RESOLVE_NOTE_MAX)
    return fieldErrorResult(
      { note: `Catatan ${RESOLVE_NOTE_MIN}–${RESOLVE_NOTE_MAX} karakter.` },
      "Periksa kembali catatan.",
    );
  // 3. Kirim ke backend.
  const response = await adminFetch<null>(`/chat-reports/${id}/resolve`, {
    method: "POST",
    body: JSON.stringify({ note: trimmedNote }),
  });
  return response.ok ? { data: null } : toResult(response);
}
