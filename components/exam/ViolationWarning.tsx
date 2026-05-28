"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { shakeVariants } from "@/lib/animations";
import { useExamStore } from "@/stores/examStore";
import { motion } from "framer-motion";

function humanizeViolation(type: string | null) {
  if (!type) return "A proctoring rule was triggered.";
  return type.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export function ViolationWarning({
  maxViolations,
  examId,
}: {
  maxViolations: number;
  examId: string;
}) {
  const router = useRouter();
  const show = useExamStore((state) => state.showViolationWarning);
  const count = useExamStore((state) => state.violationCount);
  const lastType = useExamStore((state) => state.lastViolationType);
  const dismiss = useExamStore((state) => state.dismissViolationWarning);
  const sessionId = useExamStore((state) => state.sessionId);
  const locked = count >= maxViolations;

  useEffect(() => {
    if (!locked || !sessionId) return;
    const timeout = window.setTimeout(() => {
      router.replace(`/exam/${examId}/result?session=${sessionId}`);
    }, 3000);
    return () => window.clearTimeout(timeout);
  }, [examId, locked, router, sessionId]);

  return (
    <Modal open={show} title={locked ? "Exam Auto-Submitted" : `Warning ${count}/${maxViolations}`} onClose={dismiss} locked={locked}>
      <motion.div variants={shakeVariants} animate="animate" className="rounded-2xl border border-red-400/20 bg-red-500/10 p-5">
        <ShieldAlert className="size-9 text-red-200" aria-hidden />
        <p className="mt-4 text-lg font-semibold text-white">{humanizeViolation(lastType)}</p>
        <p className="mt-2 text-sm text-red-100/80">
          {locked
            ? "Your exam has been submitted automatically. You will be redirected to the result screen."
            : `${Math.max(maxViolations - count, 0)} more violation${maxViolations - count === 1 ? "" : "s"} before auto-submit.`}
        </p>
        {!locked ? (
          <Button className="mt-5 w-full" variant="danger" onClick={dismiss}>
            I Understand
          </Button>
        ) : null}
      </motion.div>
    </Modal>
  );
}
