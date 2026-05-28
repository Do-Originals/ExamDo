"use client";

import { motion } from "framer-motion";
import type { ExamQuestionView } from "@/lib/exam-types";
import type { Option } from "@/lib/supabase/types";
import { cn } from "@/lib/utils";

export function QuestionNav({
  questions,
  answers,
  markedForReview,
  currentQuestion,
  onSelect,
}: {
  questions: ExamQuestionView[];
  answers: Record<string, Option | null>;
  markedForReview: Set<string>;
  currentQuestion: number;
  onSelect: (index: number) => void;
}) {
  const sections = ["A", "B", "C"] as const;

  return (
    <aside className="glass-card h-fit p-5">
      <h2 className="font-display text-lg font-bold">Navigator</h2>
      <div className="mt-4 grid grid-cols-6 gap-2" aria-label="Question navigator">
        {questions.map((question, index) => {
          const answered = Boolean(answers[question.id]);
          const review = markedForReview.has(question.id);
          return (
            <motion.button
              type="button"
              key={question.id}
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onSelect(index)}
              className={cn(
                "grid aspect-square min-h-9 place-items-center rounded-xl border font-mono text-xs font-bold transition",
                currentQuestion === index && "ring-2 ring-[var(--do-orange)]",
                review
                  ? "border-amber-300/40 bg-amber-500/15 text-amber-100"
                  : answered
                    ? "border-emerald-300/30 bg-emerald-500/15 text-emerald-100"
                    : "border-white/10 bg-white/[0.04] text-[var(--text-muted)]",
              )}
              aria-label={`Go to question ${index + 1}`}
            >
              {index + 1}
            </motion.button>
          );
        })}
      </div>

      <div className="mt-5 grid gap-2 text-xs text-[var(--text-secondary)]">
        <span><span className="text-emerald-300">Green</span> = answered</span>
        <span><span className="text-amber-300">Yellow</span> = review</span>
        <span><span className="text-[var(--text-muted)]">Gray</span> = unattempted</span>
      </div>

      <div className="mt-6 grid gap-4 border-t border-white/10 pt-5 text-sm">
        {sections.map((section) => {
          const inSection = questions.filter((question) => question.section === section);
          if (inSection.length === 0) return null;
          const first = questions.findIndex((question) => question.section === section) + 1;
          const last = first + inSection.length - 1;
          return (
            <div key={section}>
              <p className="font-semibold text-[var(--text-primary)]">Section {section}</p>
              <p className="text-[var(--text-muted)]">Questions {first}-{last}</p>
            </div>
          );
        })}
      </div>
    </aside>
  );
}
