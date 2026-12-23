import { cn } from "@/lib/utils";

/** Label, control, hint and error, wired together for screen readers. */
export function Field({ id, label, error, hint, optional, className, children }: {
  id: string; label: string; error?: string; hint?: string; optional?: boolean; className?: string; children: React.ReactNode;
}) {
  return (
    <div className={cn("min-w-0", className)}>
      <label htmlFor={id} className="label">
        {label} {optional && <span className="font-normal text-slate">(optional)</span>}
      </label>
      {children}
      {error ? <p id={`${id}-error`} className="error">{error}</p> : hint ? <p className="hint">{hint}</p> : null}
    </div>
  );
}
export const invalid = (id: string, error?: string) =>
  error ? { "aria-invalid": true as const, "aria-describedby": `${id}-error` } : {};
