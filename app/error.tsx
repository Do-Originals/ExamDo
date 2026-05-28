"use client";

import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <section className="glass-card max-w-xl p-8 text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--danger)]">Recovery mode</p>
        <h1 className="mt-3 font-display text-3xl font-bold">Something interrupted the page.</h1>
        <p className="mt-3 text-sm text-[var(--text-secondary)]">
          ExamDO keeps autosaving during active exams. Try recovering the screen when you are ready.
        </p>
        <p className="mt-4 rounded-xl border border-white/5 bg-white/[0.03] p-3 text-xs text-[var(--text-muted)]">
          {error.message}
        </p>
        <Button className="mt-6" onClick={reset} icon={<RotateCcw className="size-4" />}>
          Retry
        </Button>
      </section>
    </main>
  );
}
