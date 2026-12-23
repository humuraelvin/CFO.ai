"use client";

import React, { useEffect, useId, useRef } from "react";
import clsx from "clsx";
import { X } from "lucide-react";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
};

export function Button({ variant = "secondary", size = "md", className, ...props }: ButtonProps) {
  return (
    <button
      {...props}
      className={clsx(
        "focus-ring inline-flex items-center justify-center gap-2 rounded-full font-medium transition-[background-color,color,transform,opacity] duration-150 active:scale-[0.985] disabled:cursor-not-allowed disabled:opacity-45",
        size === "sm" && "h-8 px-3 text-xs",
        size === "md" && "h-10 px-4 text-sm",
        size === "lg" && "h-12 px-6 text-[15px]",
        variant === "primary" && "bg-accent text-accent-ink hover:bg-[#92f8cc]",
        variant === "secondary" && "border border-line-strong bg-white/[0.04] text-fg hover:bg-white/[0.08]",
        variant === "ghost" && "text-muted hover:bg-white/[0.06] hover:text-fg",
        variant === "danger" && "border border-danger/40 bg-danger/10 text-danger hover:bg-danger/20",
        className,
      )}
    />
  );
}

export function Card({ className, children, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div {...rest} className={clsx("card", className)}>
      {children}
    </div>
  );
}

export function Badge({
  tone = "neutral",
  className,
  children,
}: {
  tone?: "neutral" | "accent" | "warn" | "danger" | "eth" | "usdc" | "cfo";
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide",
        tone === "neutral" && "border-line-strong bg-white/[0.04] text-muted",
        tone === "accent" && "border-accent/30 bg-accent-soft text-accent",
        tone === "warn" && "border-warn/30 bg-warn/10 text-warn",
        tone === "danger" && "border-danger/30 bg-danger/10 text-danger",
        tone === "eth" && "border-eth/30 bg-eth/10 text-eth",
        tone === "usdc" && "border-usdc/30 bg-usdc/10 text-usdc",
        tone === "cfo" && "border-cfo/30 bg-cfo/10 text-cfo",
        className,
      )}
    >
      {children}
    </span>
  );
}

export function Field({
  label,
  hint,
  error,
  children,
}: {
  label: string;
  hint?: React.ReactNode;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-baseline justify-between text-xs font-medium text-muted">
        <span>{label}</span>
        {hint && <span className="text-dim">{hint}</span>}
      </span>
      {children}
      {error && (
        <span role="alert" className="mt-1.5 block text-xs text-danger">
          {error}
        </span>
      )}
    </label>
  );
}

export const inputClass =
  "focus-ring h-11 w-full rounded-xl border border-line-strong bg-black/30 px-3.5 text-sm text-fg placeholder:text-dim outline-none transition-colors focus:border-accent/60";

export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={clsx(inputClass, props.className)} />;
}

export function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={clsx(inputClass, "appearance-none pr-9", props.className)} />;
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={clsx(
        "focus-ring relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors",
        checked ? "border-accent/50 bg-accent/80" : "border-line-strong bg-white/[0.06]",
      )}
    >
      <span
        className={clsx(
          "inline-block h-4.5 w-4.5 rounded-full shadow transition-transform",
          checked ? "translate-x-[22px] bg-accent-ink" : "translate-x-[3px] bg-muted",
        )}
      />
    </button>
  );
}

export function Modal({
  open,
  onClose,
  title,
  children,
  width = "max-w-md",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  width?: string;
}) {
  const id = useId();
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const first = panelRef.current?.querySelector<HTMLElement>("input, select, button, textarea");
    first?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-6" role="presentation">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} aria-hidden />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={id}
        className={clsx("card fade-up relative w-full rounded-b-none p-6 sm:rounded-[1.25rem]", width)}
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 id={id} className="font-display text-xl">
            {title}
          </h2>
          <button onClick={onClose} aria-label="Close" className="focus-ring rounded-full p-1.5 text-muted hover:bg-white/[0.06] hover:text-fg">
            <X className="size-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Stat({ label, value, sub, tone }: { label: string; value: React.ReactNode; sub?: React.ReactNode; tone?: "up" | "down" }) {
  return (
    <div className="card p-4 sm:p-5">
      <div className="text-xs font-medium uppercase tracking-wide text-dim">{label}</div>
      <div className="tabular mt-2 font-display text-2xl text-fg sm:text-[26px]">{value}</div>
      {sub && <div className={clsx("mt-1 text-xs", tone === "up" ? "text-accent" : tone === "down" ? "text-danger" : "text-muted")}>{sub}</div>}
    </div>
  );
}

export function EmptyState({ icon, title, body, action }: { icon: React.ReactNode; title: string; body: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-line-strong px-6 py-12 text-center">
      <div className="mb-3 flex size-11 items-center justify-center rounded-full bg-white/[0.05] text-muted">{icon}</div>
      <div className="font-medium text-fg">{title}</div>
      <p className="mt-1 max-w-xs text-sm text-muted">{body}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
