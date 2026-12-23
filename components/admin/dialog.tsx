"use client";

import { Loader2, Trash2, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/client";
import { cn } from "@/lib/utils";
import { toast, toastError } from "./toast";

/** Native <dialog>: focus trapping, Escape and the backdrop come from the browser. */
export function Dialog({ title, onClose, wide, children }: { title: string; onClose: () => void; wide?: boolean; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current;
    el?.showModal();
    return () => el?.close();
  }, []);
  return (
    <dialog ref={ref} aria-label={title} onCancel={(e) => { if (e.target === ref.current) { e.preventDefault(); onClose(); } }}
      className={cn("m-auto max-h-[92dvh] w-[calc(100%-1rem)] overscroll-contain sm:w-[calc(100%-1.5rem)] overflow-y-auto rounded-2xl bg-white p-0 text-ink shadow-lift backdrop:bg-brand-deep/60", wide ? "max-w-3xl" : "max-w-md")}>
      <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-line bg-white px-4 py-2.5 sm:px-6 sm:py-4">
        <h2 className="min-w-0 text-lg font-bold wrap-anywhere sm:text-xl">{title}</h2>
        <button type="button" onClick={onClose} aria-label="Close" className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-mist"><X className="size-5" aria-hidden /></button>
      </div>
      <div className="p-4 sm:p-6">{children}</div>
    </dialog>
  );
}

export function DeleteButton({ url, name, after, compact }: { url: string; name: string; after?: string; compact?: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  async function remove() {
    setBusy(true);
    try {
      toast((await api(url, "DELETE")).message);
      setOpen(false);
      if (after) router.push(after);
      router.refresh();
    } catch (e) {
      toastError(e);
      setOpen(false);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      {compact
        ? <button type="button" onClick={() => setOpen(true)} aria-label={`Delete ${name}`} className="grid size-11 place-items-center rounded-lg lg:size-10 text-danger hover:bg-danger/8"><Trash2 className="size-4.5" aria-hidden /></button>
        : <button type="button" onClick={() => setOpen(true)} className="btn btn-outline btn-sm text-danger hover:border-danger hover:text-danger"><Trash2 className="size-4" aria-hidden />Delete</button>}
      {open && (
        <Dialog title="Delete permanently?" onClose={() => setOpen(false)}>
          <p className="leading-relaxed"><strong className="wrap-anywhere">{name}</strong> will be removed. This cannot be undone.</p>
          <div className="mt-6 flex justify-end gap-3">
            <button type="button" className="btn btn-outline" onClick={() => setOpen(false)}>Keep it</button>
            <button type="button" className="btn btn-danger" disabled={busy} onClick={remove}>{busy && <Loader2 className="size-4 animate-spin" aria-hidden />}Delete</button>
          </div>
        </Dialog>
      )}
    </>
  );
}
