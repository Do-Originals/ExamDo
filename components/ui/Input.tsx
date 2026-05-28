"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export type InputProps = React.InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
  error?: string;
  hint?: string;
};

export const Input = React.forwardRef<HTMLInputElement, InputProps>(function Input(
  { className, label, error, hint, id, ...props },
  ref,
) {
  const inputId = id ?? props.name;
  const describedBy = error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined;

  return (
    <label className="grid gap-2 text-sm text-[var(--text-secondary)]" htmlFor={inputId}>
      {label ? <span className="font-medium">{label}</span> : null}
      <input
        ref={ref}
        id={inputId}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy}
        className={cn(
          "h-12 rounded-xl border border-white/10 bg-[var(--surface-2)] px-4 text-[var(--text-primary)] outline-none transition placeholder:text-[var(--text-muted)] focus:border-[var(--do-orange)] focus:ring-2 focus:ring-[rgba(244,98,42,0.2)]",
          className,
        )}
        {...props}
      />
      {hint ? (
        <span id={`${inputId}-hint`} className="text-xs text-[var(--text-muted)]">
          {hint}
        </span>
      ) : null}
      {error ? (
        <span id={`${inputId}-error`} className="text-xs text-[var(--danger)]">
          {error}
        </span>
      ) : null}
    </label>
  );
});
