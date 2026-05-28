"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, CircleAlert } from "lucide-react";

export type ToastState = {
  message: string;
  tone?: "success" | "danger" | "info";
};

export function Toast({ toast }: { toast: ToastState | null }) {
  const tone = toast?.tone ?? "info";
  const Icon = tone === "danger" ? CircleAlert : CheckCircle2;

  return (
    <AnimatePresence>
      {toast ? (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 8 }}
          className="fixed bottom-5 right-5 z-50 flex max-w-sm items-center gap-3 rounded-2xl border border-white/10 bg-[var(--surface-2)] px-4 py-3 text-sm shadow-2xl"
          role="status"
        >
          <Icon
            className={tone === "danger" ? "size-5 text-[var(--danger)]" : "size-5 text-[var(--success)]"}
            aria-hidden
          />
          <span>{toast.message}</span>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
