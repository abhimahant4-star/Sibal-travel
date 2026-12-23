"use client";

import { CircleAlert, CircleCheck } from "lucide-react";
import { useSyncExternalStore } from "react";

type Toast = { id: number; text: string; error: boolean };
let toasts: Toast[] = [];
let next = 1;
const listeners = new Set<() => void>();
const EMPTY: Toast[] = [];
const set = (t: Toast[]) => { toasts = t; listeners.forEach((l) => l()); };

export function toast(text: string, error = false) {
  const id = next++;
  set([...toasts.slice(-2), { id, text, error }]);
  setTimeout(() => set(toasts.filter((t) => t.id !== id)), error ? 7000 : 4000);
}
export const toastError = (e: unknown) => toast(e instanceof Error ? e.message : "Something went wrong. Please try again.", true);

export function Toaster() {
  const list = useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, () => toasts, () => EMPTY);
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-4 bottom-4 z-[60] flex flex-col items-center gap-2 sm:items-end">
      {list.map((t) => (
        <p key={t.id} popover="manual" ref={(el) => { if (el && !el.matches(":popover-open")) el.showPopover(); }}
          className={`inset-x-4 top-auto bottom-4 m-0 ml-auto flex w-fit max-w-sm items-center gap-2.5 rounded-xl px-4 py-3 font-medium text-white shadow-lift ${t.error ? "bg-danger" : "bg-ink"}`}>
          {t.error ? <CircleAlert className="size-5 shrink-0" aria-hidden /> : <CircleCheck className="size-5 shrink-0 text-[#6fd68b]" aria-hidden />}{t.text}
        </p>
      ))}
    </div>
  );
}
