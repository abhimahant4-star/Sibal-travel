import { Loader2 } from "lucide-react";

export function EmptyState({ title, text, children }: { title: string; text?: string; children?: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-[#b9c8bf] bg-mist px-6 py-14 text-center">
      <p className="font-display text-lg font-semibold">{title}</p>
      {text && <p className="mx-auto mt-1.5 max-w-md text-slate">{text}</p>}
      {children && <div className="mt-5 flex flex-wrap justify-center gap-3">{children}</div>}
    </div>
  );
}

export function PageLoading() {
  return (
    <div className="grid min-h-[50vh] place-items-center text-brand" role="status">
      <Loader2 className="size-8 animate-spin" aria-hidden />
      <span className="sr-only">Loading</span>
    </div>
  );
}
