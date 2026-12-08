// Komponen ResolveReportDialog: tombol "Selesaikan laporan" dan dialognya di halaman satu laporan chat. Catatan admin
// dikirim lewat server action resolveChatReport (app/actions/admin/chat-reports.ts) dan juga diteruskan ke pelapor.
// "use client": komponen ini berjalan di peramban (client component) karena memakai state dan router.
"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { resolveChatReport } from "@/app/actions/admin/chat-reports";
import { Button } from "@/app/components/ui/Button";
import { Dialog } from "@/app/components/ui/Dialog";
import { Field } from "@/app/components/ui/Field";
import { Textarea } from "@/app/components/ui/Input";
import { toast } from "@/app/components/ui/Toast";
import { callAction } from "@/lib/action";
import { RESOLVE_NOTE_MAX } from "@/services/admin-chat-report.service";

/**
 * Tombol dan dialog menyelesaikan satu laporan chat.
 * @param props.reportId nomor laporan
 * @returns tombol dan dialog berisi isian catatan
 */
export function ResolveReportDialog({ reportId }: { reportId: number }) {
  // 1. State dialog, isian catatan, galat, dan tanda sedang mengirim.
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("");
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);

  // 2. Kirim catatan penyelesaian.
  async function submit(event: FormEvent) {
    // 1. Cegah kirim ganda, lalu panggil server action.
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    const result = await callAction(() => resolveChatReport(String(reportId), note));
    setBusy(false);
    // 2. Gagal: galat catatan tampil di isian, galat lain jadi toast. 409 = sudah diselesaikan admin lain.
    if ("error" in result) {
      if (result.error.fields?.note) return setError(result.error.fields.note[0]);
      toast({ tone: "danger", message: result.error.message });
      if (result.error.code === "CONFLICT") {
        setOpen(false);
        router.refresh();
      }
      return;
    }
    // 3. Berhasil: tutup dialog, toast, muat ulang halaman.
    setOpen(false);
    toast({ tone: "success", message: "Laporan diselesaikan. Pelapor sudah dikabari." });
    router.refresh();
  }

  return (
    <>
      <Button onClick={() => setOpen(true)}>Selesaikan laporan</Button>
      <Dialog open={open} onClose={() => setOpen(false)} title="Selesaikan laporan">
        <form onSubmit={submit} noValidate className="flex flex-col gap-4">
          <p className="text-ink">Tulis tindakan yang sudah diambil. Catatan ini juga dikirim ke pelapor.</p>
          <Field label="Catatan untuk pelapor" id={`resolve-${reportId}`} required error={error}>
            <Textarea
              autoFocus
              value={note}
              maxLength={RESOLVE_NOTE_MAX}
              onChange={(event) => {
                setNote(event.target.value);
                setError(undefined);
              }}
            />
          </Field>
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Batal
            </Button>
            <Button type="submit" loading={busy} loadingText="Menyimpan…">
              Selesaikan
            </Button>
          </div>
        </form>
      </Dialog>
    </>
  );
}
