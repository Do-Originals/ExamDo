"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Play } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useFullscreen } from "@/hooks/useFullscreen";

export function StartExamButton({ examId }: { examId: string }) {
  const router = useRouter();
  const { requestFullscreen } = useFullscreen();
  const [loading, setLoading] = useState(false);

  const start = async () => {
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

  return (
    <Button onClick={start} disabled={loading} icon={<Play className="size-4" />} className="w-full sm:w-auto">
      {loading ? "Starting..." : "Enter Fullscreen & Start"}
    </Button>
  );
}
