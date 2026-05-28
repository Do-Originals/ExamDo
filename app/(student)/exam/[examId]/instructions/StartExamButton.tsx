"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Play, MonitorX } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useFullscreen } from "@/hooks/useFullscreen";

export function StartExamButton({ examId }: { examId: string }) {
  const router = useRouter();
  const { requestFullscreen } = useFullscreen();
  const [loading, setLoading] = useState(false);
  const [desktopBlocked, setDesktopBlocked] = useState(false);

  const start = async () => {
    if (window.innerWidth < 900) {
      setDesktopBlocked(true);
      return;
    }

    setLoading(true);
    await requestFullscreen();
    const response = await fetch("/api/exam/start", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ examId }),
    });

    const data: unknown = await response.json();
    if (!response.ok || typeof data !== "object" || data === null || !("sessionId" in data)) {
      setLoading(false);
      return;
    }

    router.replace(`/exam/${examId}/take`);
  };

  if (desktopBlocked) {
    return (
      <div className="rounded-2xl border border-red-400/20 bg-red-500/10 p-4 text-sm text-red-100">
        <MonitorX className="mb-2 size-5" aria-hidden />
        Exams must be taken on a desktop/laptop browser.
      </div>
    );
  }

  return (
    <Button onClick={start} disabled={loading} icon={<Play className="size-4" />} className="w-full sm:w-auto">
      {loading ? "Starting..." : "Enter Fullscreen & Start"}
    </Button>
  );
}
