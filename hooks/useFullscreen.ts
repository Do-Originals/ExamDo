"use client";

import { useCallback } from "react";

export function useFullscreen() {
  const requestFullscreen = useCallback(async () => {
    try {
      await document.documentElement.requestFullscreen({
        navigationUI: "hide",
      });
    } catch (error) {
      console.warn("Fullscreen denied:", error);
    }
  }, []);

  return { requestFullscreen };
}
