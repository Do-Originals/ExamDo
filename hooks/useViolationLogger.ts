"use client";

import { useCallback } from "react";
import type { ViolationType } from "@/lib/supabase/types";

export function useViolationLogger(sessionId: string) {
  return useCallback(
    async (type: ViolationType, metadata?: Record<string, unknown>) => {
      await fetch("/api/violation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          type,
          metadata,
          occurred_at: new Date().toISOString(),
        }),
        keepalive: true,
      });
    },
    [sessionId],
  );
}
