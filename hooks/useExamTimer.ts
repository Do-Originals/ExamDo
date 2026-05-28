"use client";

import { useEffect } from "react";
import { useExamStore } from "@/stores/examStore";

export function useExamTimer(onExpire: () => void, enabled = true) {
  const timeRemaining = useExamStore((state) => state.timeRemaining);
  const decrementTimer = useExamStore((state) => state.decrementTimer);

  useEffect(() => {
    if (!enabled) return;

    if (timeRemaining <= 0) {
      onExpire();
      return;
    }

    const interval = window.setInterval(() => {
      decrementTimer();
    }, 1000);

    return () => window.clearInterval(interval);
  }, [decrementTimer, enabled, onExpire, timeRemaining]);
}
