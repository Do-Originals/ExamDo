"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Flag, RotateCcw } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import type { ExamQuestionView } from "@/lib/exam-types";
import type { Option } from "@/lib/supabase/types";
import { questionVariants } from "@/lib/animations";
import { cn } from "@/lib/utils";

export function QuestionCard({
  question,
  questionNumber,
  totalQuestions,
  selected,
  marked,
  onSelect,
  onClear,
  onToggleReview,
}: {
  question: ExamQuestionView;
  questionNumber: number;
  totalQuestions: number;
  selected: Option | null;
  marked: boolean;
  onSelect: (option: Option) => void;
  onClear: () => void;
  onToggleReview: () => void;
}) {
  return (
    <AnimatePresence mode="wait">
      <motion.section
        key={question.id}
        variants={questionVariants}
        initial="enter"
        animate="center"
        exit="exit"
        className="exam-content glass-card flex min-h-[32rem] flex-col p-6"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={question.section === "A" ? "orange" : question.section === "B" ? "pink" : "blue"}>
                Section {question.section}
              </Badge>
              <Badge tone="gray">{question.marksPerQ} mark{question.marksPerQ === 1 ? "" : "s"}</Badge>
            </div>
            <p className="mt-3 text-sm text-[var(--text-secondary)]">
              Question {questionNumber} of {totalQuestions}
            </p>
          </div>
          {marked ? <Badge tone="amber">Marked for review</Badge> : null}
        </div>

        {question.scenarioText ? (
          <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-sm leading-6 text-[var(--text-secondary)]">
            {question.scenarioText}
          </div>
        ) : null}

        <h2 className="mt-6 font-display text-2xl font-bold leading-snug text-[var(--text-primary)]">
          {question.questionText}
        </h2>

        <div className="mt-7 grid gap-3">
          {question.options.map((option) => {
            const active = selected === option.key;
            return (
              <motion.button
                key={option.key}
                type="button"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.99 }}
                onClick={() => onSelect(option.key)}
                className={cn(
                  "flex min-h-14 items-center gap-4 rounded-2xl border p-4 text-left transition",
                  active
                    ? "border-orange-300/50 bg-orange-500/10 text-white"
                    : "border-white/10 bg-white/[0.03] text-[var(--text-secondary)] hover:border-white/20 hover:bg-white/[0.05]",
                )}
                aria-pressed={active}
              >
                <span
                  className={cn(
                    "grid size-8 shrink-0 place-items-center rounded-full border font-mono text-sm font-bold",
                    active ? "border-orange-300 bg-[var(--do-orange)] text-white" : "border-white/15 text-[var(--text-muted)]",
                  )}
                >
                  {option.key}
                </span>
                <span>{option.text}</span>
              </motion.button>
            );
          })}
        </div>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-8">
          <div className="flex flex-wrap gap-3">
            <Button
              variant={marked ? "warning" : "secondary"}
              onClick={onToggleReview}
              icon={<Flag className="size-4" />}
            >
              Mark Review
            </Button>
            <Button variant="ghost" onClick={onClear} icon={<RotateCcw className="size-4" />}>
              Clear
            </Button>
          </div>
        </div>
      </motion.section>
    </AnimatePresence>
  );
}
