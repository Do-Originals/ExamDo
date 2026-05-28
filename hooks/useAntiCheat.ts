"use client";

import { useCallback, useEffect, useRef } from "react";
import type { ViolationType } from "@/lib/supabase/types";
import { useExamStore } from "@/stores/examStore";

export function useAntiCheat(sessionId: string, maxViolations: number) {
  const addViolation = useExamStore((state) => state.addViolation);
  const autoSubmit = useExamStore((state) => state.autoSubmit);
  const devtoolsRef = useRef({ open: false });
  const idleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const idleLimitMs = 5 * 60 * 1000;

  const logViolation = useCallback(
    async (type: ViolationType, metadata?: Record<string, unknown>) => {
      const newCount = addViolation(type);
      void fetch("/api/violation", {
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

      if (newCount >= maxViolations) {
        await autoSubmit(sessionId, type);
      }

      return newCount;
    },
    [addViolation, autoSubmit, maxViolations, sessionId],
  );

  const resetIdleTimer = useCallback(() => {
    if (idleTimerRef.current) {
      clearTimeout(idleTimerRef.current);
    }

    idleTimerRef.current = setTimeout(() => {
      void logViolation("idle_timeout", {
        idle_duration_ms: idleLimitMs,
      });
    }, idleLimitMs);
  }, [logViolation]);

  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden) {
        void logViolation("tab_switch", {
          hidden_at: new Date().toISOString(),
        });
      }
    };

    const handleBlur = () => {
      void logViolation("window_blur", { timestamp: Date.now() });
    };

    const handleFullscreen = () => {
      if (!document.fullscreenElement) {
        void logViolation("fullscreen_exit");
        window.setTimeout(() => {
          void document.documentElement.requestFullscreen().catch(() => undefined);
        }, 3000);
      }
    };

    const handleContextMenu = (event: MouseEvent) => {
      event.preventDefault();
      event.stopPropagation();
      void logViolation("right_click");
    };

    const handleKeydown = (event: KeyboardEvent) => {
      const blockedKeys = [
        "F1",
        "F2",
        "F3",
        "F4",
        "F5",
        "F6",
        "F7",
        "F8",
        "F9",
        "F10",
        "F11",
        "F12",
        "PrintScreen",
        "Escape",
      ];
      const blocked =
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        blockedKeys.includes(event.key) ||
        (event.altKey && event.key === "Tab") ||
        (event.metaKey && event.key === "Tab");

      if (blocked) {
        event.preventDefault();
        event.stopImmediatePropagation();
        void logViolation("keyboard_shortcut", {
          key: event.key,
          ctrl: event.ctrlKey,
          alt: event.altKey,
          meta: event.metaKey,
        });
      }

      resetIdleTimer();
    };

    const blockCopy = (event: ClipboardEvent) => {
      event.preventDefault();
      void logViolation("copy_attempt", { type: event.type });
    };

    const handlePrint = () => {
      window.stop();
      void logViolation("keyboard_shortcut", {
        action: "print_attempt",
      });
    };

    const blockDrag = (event: DragEvent) => event.preventDefault();

    const devCheck = window.setInterval(() => {
      const widthOpen = window.outerWidth - window.innerWidth > 160;
      const heightOpen = window.outerHeight - window.innerHeight > 160;
      if ((widthOpen || heightOpen) && !devtoolsRef.current.open) {
        devtoolsRef.current.open = true;
        void logViolation("devtools_open", {
          method: "size_heuristic",
        });
      } else if (!widthOpen && !heightOpen) {
        devtoolsRef.current.open = false;
      }
    }, 1000);

    const handleUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "Leaving will auto-submit your exam!";
      return event.returnValue;
    };

    const activityEvents = ["mousedown", "mousemove", "keydown", "scroll", "touchstart"] as const;

    document.body.style.userSelect = "none";
    document.body.style.setProperty("-webkit-user-select", "none");
    activityEvents.forEach((eventName) => {
      window.addEventListener(eventName, resetIdleTimer, { passive: true });
    });
    resetIdleTimer();

    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("blur", handleBlur);
    document.addEventListener("fullscreenchange", handleFullscreen);
    document.addEventListener("contextmenu", handleContextMenu);
    document.addEventListener("keydown", handleKeydown, true);
    document.addEventListener("copy", blockCopy);
    document.addEventListener("cut", blockCopy);
    document.addEventListener("paste", blockCopy);
    window.addEventListener("beforeprint", handlePrint);
    window.addEventListener("beforeunload", handleUnload);
    document.addEventListener("dragstart", blockDrag);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("blur", handleBlur);
      document.removeEventListener("fullscreenchange", handleFullscreen);
      document.removeEventListener("contextmenu", handleContextMenu);
      document.removeEventListener("keydown", handleKeydown, true);
      document.removeEventListener("copy", blockCopy);
      document.removeEventListener("cut", blockCopy);
      document.removeEventListener("paste", blockCopy);
      window.removeEventListener("beforeprint", handlePrint);
      window.removeEventListener("beforeunload", handleUnload);
      document.removeEventListener("dragstart", blockDrag);
      activityEvents.forEach((eventName) => {
        window.removeEventListener(eventName, resetIdleTimer);
      });
      window.clearInterval(devCheck);
      if (idleTimerRef.current) {
        clearTimeout(idleTimerRef.current);
      }
      document.body.style.userSelect = "";
      document.body.style.removeProperty("-webkit-user-select");
    };
  }, [logViolation, resetIdleTimer]);
}
