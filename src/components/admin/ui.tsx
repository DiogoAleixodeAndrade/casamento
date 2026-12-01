"use client";
import { createContext, useCallback, useContext, useState } from "react";
import { CheckCircle2, AlertCircle, X } from "lucide-react";
import clsx from "clsx";

export const cx = clsx;

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 border-b border-cafe/10 pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-display text-4xl text-cafe">{title}</h1>
        {description && <p className="mt-1 max-w-2xl text-sm text-ink/60">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Panel({ title, children, className, actions }: { title?: string; children: React.ReactNode; className?: string; actions?: React.ReactNode }) {
  return (
    <section className={cx("rounded-md border border-cafe/10 bg-white p-5 shadow-[0_1px_2px_rgba(46,36,30,0.04)]", className)}>
      {(title || actions) && (
        <div className="mb-4 flex items-center justify-between gap-3">
          {title && <h2 className="text-[0.7rem] font-medium uppercase tracking-[0.18em] text-cafe/70">{title}</h2>}
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}

type BtnProps = React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "ghost" | "danger" | "outline"; size?: "sm" | "md" };
export function Btn({ variant = "primary", size = "md", className, ...p }: BtnProps) {
  return (
    <button
      {...p}
      className={cx(
        "inline-flex items-center justify-center gap-2 rounded-md font-medium transition disabled:cursor-not-allowed disabled:opacity-50",
        size === "sm" ? "px-2.5 py-1.5 text-xs" : "px-4 py-2 text-sm",
        variant === "primary" && "bg-cafe text-ivory hover:bg-ink",
        variant === "outline" && "border border-cafe/20 bg-white text-cafe hover:border-cafe/50",
        variant === "ghost" && "text-cafe hover:bg-cream",
        variant === "danger" && "border border-red-200 bg-white text-red-700 hover:bg-red-50",
        className,
      )}
    />
  );
}

export const inputCls =
  "w-full rounded-md border border-cafe/15 bg-white px-3 py-2 text-sm text-ink placeholder:text-ink/35 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/20";

export function Field({ label, hint, children, className }: { label: string; hint?: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={cx("block", className)}>
      <span className="mb-1 block text-xs font-medium text-cafe/80">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-[0.7rem] text-ink/45">{hint}</span>}
    </label>
  );
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label?: string }) {
  return (
    <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className="inline-flex items-center gap-2 text-sm text-ink/80">
      <span className={cx("relative h-5 w-9 rounded-full transition", checked ? "bg-olive" : "bg-cafe/20")}>
        <span className={cx("absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all", checked ? "left-[18px]" : "left-0.5")} />
      </span>
      {label}
    </button>
  );
}

const STATUS: Record<string, [string, string]> = {
  paid: ["Confirmado", "bg-emerald-50 text-emerald-800 ring-emerald-200"],
  pending: ["Pendente", "bg-amber-50 text-amber-800 ring-amber-200"],
  cancelled: ["Cancelado", "bg-zinc-100 text-zinc-600 ring-zinc-200"],
  approved: ["Aprovado", "bg-emerald-50 text-emerald-800 ring-emerald-200"],
  hidden: ["Oculto", "bg-zinc-100 text-zinc-600 ring-zinc-200"],
  yes: ["Confirmado", "bg-emerald-50 text-emerald-800 ring-emerald-200"],
  no: ["Ausente", "bg-rose-50 text-rose-800 ring-rose-200"],
  waiting: ["Aguardando", "bg-amber-50 text-amber-800 ring-amber-200"],
  public: ["Público", "bg-sky-50 text-sky-800 ring-sky-200"],
  link: ["Somente link", "bg-violet-50 text-violet-800 ring-violet-200"],
};
export function Badge({ status, children }: { status: string; children?: React.ReactNode }) {
  const [label, cls] = STATUS[status] ?? [status, "bg-zinc-100 text-zinc-700 ring-zinc-200"];
  return <span className={cx("inline-flex items-center rounded-full px-2 py-0.5 text-[0.7rem] font-medium ring-1 ring-inset", cls)}>{children ?? label}</span>;
}

type Toast = { id: number; kind: "ok" | "error"; text: string };
const ToastCtx = createContext<(kind: Toast["kind"], text: string) => void>(() => {});
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const push = useCallback((kind: Toast["kind"], text: string) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, kind, text }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), kind === "error" ? 7000 : 3500);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="fixed bottom-4 right-4 z-[100] flex w-[min(92vw,380px)] flex-col gap-2" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={cx("flex items-start gap-3 rounded-md border bg-white p-3 text-sm shadow-lg", t.kind === "ok" ? "border-emerald-200" : "border-red-200")}>
            {t.kind === "ok" ? <CheckCircle2 size={18} className="text-emerald-600" /> : <AlertCircle size={18} className="text-red-600" />}
            <span className="flex-1 text-ink/80">{t.text}</span>
            <button onClick={() => setToasts((x) => x.filter((y) => y.id !== t.id))} aria-label="Fechar"><X size={14} /></button>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}
export const useToast = () => useContext(ToastCtx);

export function Drawer({ open, onClose, title, children, footer, wide }: {
  open: boolean; onClose: () => void; title: string; children: React.ReactNode; footer?: React.ReactNode; wide?: boolean;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[90]" role="dialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0 bg-ink/30" onClick={onClose} />
      <div className={cx("absolute inset-y-0 right-0 flex w-full flex-col bg-ivory shadow-2xl", wide ? "max-w-3xl" : "max-w-xl")}>
        <div className="flex items-center justify-between border-b border-cafe/10 px-5 py-4">
          <h2 className="font-display text-2xl text-cafe">{title}</h2>
          <button onClick={onClose} aria-label="Fechar"><X size={20} /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-5">{children}</div>
        {footer && <div className="flex justify-end gap-2 border-t border-cafe/10 bg-white px-5 py-3">{footer}</div>}
      </div>
    </div>
  );
}

export function Stat({ label, value, hint, icon }: { label: string; value: React.ReactNode; hint?: string; icon?: React.ReactNode }) {
  return (
    <div className="rounded-md border border-cafe/10 bg-white p-4">
      <div className="flex items-center justify-between text-xs uppercase tracking-[0.14em] text-cafe/60">{label}{icon}</div>
      <div className="mt-2 font-display text-3xl text-cafe">{value}</div>
      {hint && <div className="mt-1 text-xs text-ink/50">{hint}</div>}
    </div>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <div className="rounded-md border border-dashed border-cafe/20 p-10 text-center text-sm text-ink/50">{children}</div>;
}
