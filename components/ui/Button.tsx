"use client";

import * as React from "react";
import { motion } from "framer-motion";
import type { HTMLMotionProps } from "framer-motion";
import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "success" | "warning";
type ButtonSize = "sm" | "md" | "lg" | "icon";

const variantClasses: Record<ButtonVariant, string> = {
  primary: "bg-[image:var(--do-gradient)] text-white shadow-lg shadow-red-950/30",
  secondary: "border border-white/10 bg-white/[0.04] text-[var(--text-primary)] hover:bg-white/[0.07]",
  ghost: "text-[var(--text-secondary)] hover:bg-white/[0.05] hover:text-[var(--text-primary)]",
  danger: "bg-[var(--danger)] text-white shadow-lg shadow-red-950/30",
  success: "bg-[var(--success)] text-white shadow-lg shadow-emerald-950/30",
  warning: "bg-[var(--warning)] text-black shadow-lg shadow-amber-950/30",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-9 px-3 text-sm",
  md: "h-11 px-4 text-sm",
  lg: "h-12 px-5 text-base",
  icon: "size-10 p-0",
};

export type ButtonProps = Omit<HTMLMotionProps<"button">, "children"> & {
  children?: React.ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: React.ReactNode;
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { className, variant = "primary", size = "md", icon, children, disabled, type = "button", ...props },
  ref,
) {
  return (
    <motion.button
      ref={ref}
      type={type}
      whileHover={disabled ? undefined : { y: -1 }}
      whileTap={disabled ? undefined : { scale: 0.98 }}
      transition={{ duration: 0.18, ease: "easeOut" }}
      className={cn(
        "inline-flex shrink-0 items-center justify-center gap-2 rounded-xl font-semibold outline-none transition focus-visible:ring-2 focus-visible:ring-[var(--do-orange)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface-0)] disabled:cursor-not-allowed disabled:opacity-50",
        variantClasses[variant],
        sizeClasses[size],
        className,
      )}
      disabled={disabled}
      {...props}
    >
      {icon}
      {children}
    </motion.button>
  );
});
