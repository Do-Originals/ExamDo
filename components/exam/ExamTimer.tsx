"use client";

import { Clock3 } from "lucide-react";
import { useExamStore } from "@/stores/examStore";
import { cn } from "@/lib/utils";

function formatTime(totalSeconds: number) {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return [hours, minutes, seconds].map((part) => part.toString().padStart(2, "0")).join(":");
}

export function ExamTimer() {
  const timeRemaining = useExamStore((state) => state.timeRemaining);
  const isCritical = timeRemaining <= 300;

  return (
    <div
      className={cn(
        "inline-flex h-11 items-center gap-2 rounded-xl border px-4 font-mono text-sm font-bold",
        isCritical
          ? "border-red-400/30 bg-red-500/10 text-red-200"
          : "border-white/10 bg-white/[0.04] text-[var(--text-primary)]",
      )}
      aria-label={`Time remaining ${formatTime(timeRemaining)}`}
    >
      <Clock3 className="size-4" aria-hidden />
      {formatTime(timeRemaining)}
    </div>
  );
}
