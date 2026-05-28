"use client";

import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import { cardVariants } from "@/lib/animations";

export function StatCard({
  label,
  value,
  helper,
  icon,
}: {
  label: string;
  value: string;
  helper?: string;
  icon: React.ReactNode;
}) {
  return (
    <motion.article variants={cardVariants} initial="initial" animate="animate" className="glass-card p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-[var(--text-secondary)]">{label}</p>
          <p className="mt-2 font-mono text-3xl font-bold">{value}</p>
        </div>
        <span className="grid size-11 place-items-center rounded-2xl bg-white/[0.05] text-[var(--do-orange)]">
          {icon}
        </span>
      </div>
      {helper ? <p className="mt-4 text-xs text-[var(--text-muted)]">{helper}</p> : null}
    </motion.article>
  );
}
