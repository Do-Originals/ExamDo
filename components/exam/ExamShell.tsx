"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, MonitorX, Send } from "lucide-react";
import { DoLogo } from "@/components/brand/DoLogo";
import { ExamTimer } from "@/components/exam/ExamTimer";
import { ProgressBar } from "@/components/exam/ProgressBar";
import { QuestionCard } from "@/components/exam/QuestionCard";
import { QuestionNav } from "@/components/exam/QuestionNav";
import { ViolationWarning } from "@/components/exam/ViolationWarning";
import { Button } from "@/components/ui/Button";
import { useAntiCheat } from "@/hooks/useAntiCheat";
import { useExamTimer } from "@/hooks/useExamTimer";
import type { ExamQuestionView, ExamRuntime, ExamSessionRuntime } from "@/lib/exam-types";
import type { Option } from "@/lib/supabase/types";
import { useExamStore } from "@/stores/examStore";

export function ExamShell({
  exam,
  session,
  questions,
  initialAnswers,
}: {
  exam: ExamRuntime;
  session: ExamSessionRuntime;
  questions: ExamQuestionView[];
  initialAnswers: Record<string, Option | null>;
}) {
  const router = useRouter();
  const [desktopReady, setDesktopReady] = useState(true);
  const initialize = useExamStore((state) => state.initialize);
  const answers = useExamStore((state) => state.answers);
  const currentQuestion = useExamStore((state) => state.currentQuestion);
  const markedForReview = useExamStore((state) => state.markedForReview);
  const setAnswer = useExamStore((state) => state.setAnswer);
  const clearAnswer = useExamStore((state) => state.clearAnswer);
  const markForReview = useExamStore((state) => state.markForReview);
  const setCurrentQuestion = useExamStore((state) => state.setCurrentQuestion);
  const submitExam = useExamStore((state) => state.submitExam);
  const autoSubmit = useExamStore((state) => state.autoSubmit);
  const isSubmitting = useExamStore((state) => state.isSubmitting);
  const timeRemaining = useExamStore((state) => state.timeRemaining);
  const activeSessionId = useExamStore((state) => state.sessionId);
  const answeredCount = useMemo(() => questions.filter((question) => Boolean(answers[question.id])).length, [answers, questions]);
  const reviewCount = markedForReview.size;
  const question = questions[currentQuestion] ?? questions[0];

  useEffect(() => {
    setDesktopReady(window.innerWidth >= 900);
    initialize({
      sessionId: session.id,
      answers: initialAnswers,
      timeRemaining: session.timeRemainingSecs ?? exam.durationMins * 60,
    });
  }, [exam.durationMins, initialAnswers, initialize, session.id, session.timeRemainingSecs]);

  useAntiCheat(session.id, exam.maxViolations);

  const handleExpire = useCallback(() => {
    void autoSubmit(session.id, "timer_expired").then(() => {
      router.replace(`/exam/${exam.id}/result?session=${session.id}`);
    });
  }, [autoSubmit, exam.id, router, session.id]);

  useExamTimer(handleExpire, activeSessionId === session.id);

  useEffect(() => {
    const interval = window.setInterval(() => {
      const state = useExamStore.getState();
      void fetch("/api/exam/autosave", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: session.id,
          answers: state.answers,
          timeRemainingSecs: state.timeRemaining,
        }),
        keepalive: true,
      });
    }, 20000);

    return () => window.clearInterval(interval);
  }, [session.id]);

  const submit = async () => {
    const confirmed = window.confirm("Submit your exam now? You cannot change answers after submission.");
    if (!confirmed) return;
    await submitExam(session.id);
    router.replace(`/exam/${exam.id}/result?session=${session.id}`);
  };

  if (!desktopReady) {
    return (
      <main className="flex min-h-screen items-center justify-center px-6">
        <section className="glass-card max-w-lg p-8 text-center">
          <MonitorX className="mx-auto size-12 text-[var(--danger)]" aria-hidden />
          <h1 className="mt-4 font-display text-3xl font-bold">Desktop browser required</h1>
          <p className="mt-3 text-sm text-[var(--text-secondary)]">
            Exams must be taken on a desktop/laptop browser.
          </p>
        </section>
      </main>
    );
  }

  if (!question) {
    return (
      <main className="flex min-h-screen items-center justify-center px-6">
        <section className="glass-card max-w-lg p-8 text-center">
          <h1 className="font-display text-3xl font-bold">No questions available</h1>
          <p className="mt-3 text-sm text-[var(--text-secondary)]">Contact your teacher before starting this exam.</p>
        </section>
      </main>
    );
  }

  return (
    <main className="exam-active min-h-screen px-5 py-5">
      <div className="mx-auto max-w-7xl">
        <header className="glass-card sticky top-4 z-20 mb-5 p-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <DoLogo />
            <div className="flex items-center gap-3">
              <div className="hidden text-right md:block">
                <p className="font-semibold">{exam.title}</p>
                <p className="text-xs text-[var(--text-muted)]">{timeRemaining <= 300 ? "Final minutes" : "Exam in progress"}</p>
              </div>
              <ExamTimer />
            </div>
          </div>
          <div className="mt-4">
            <ProgressBar answered={answeredCount} total={questions.length} />
          </div>
        </header>

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <section className="grid gap-4">
            <QuestionCard
              question={question}
              questionNumber={currentQuestion + 1}
              totalQuestions={questions.length}
              selected={answers[question.id] ?? null}
              marked={markedForReview.has(question.id)}
              onSelect={(option) => setAnswer(question.id, option)}
              onClear={() => clearAnswer(question.id)}
              onToggleReview={() => markForReview(question.id)}
            />

            <div className="glass-card flex flex-wrap items-center justify-between gap-3 p-4">
              <Button
                variant="secondary"
                disabled={currentQuestion === 0}
                onClick={() => setCurrentQuestion(Math.max(0, currentQuestion - 1))}
                icon={<ArrowLeft className="size-4" />}
              >
                Prev
              </Button>
              <div className="flex flex-wrap items-center gap-4 text-sm text-[var(--text-secondary)]">
                <span>Answered: {answeredCount}</span>
                <span>Skipped: {questions.length - answeredCount}</span>
                <span>Review: {reviewCount}</span>
              </div>
              {currentQuestion < questions.length - 1 ? (
                <Button
                  onClick={() => setCurrentQuestion(Math.min(questions.length - 1, currentQuestion + 1))}
                  icon={<ArrowRight className="size-4" />}
                >
                  Next
                </Button>
              ) : (
                <Button disabled={isSubmitting} onClick={submit} icon={<Send className="size-4" />}>
                  Submit Exam
                </Button>
              )}
            </div>
          </section>

          <QuestionNav
            questions={questions}
            answers={answers}
            markedForReview={markedForReview}
            currentQuestion={currentQuestion}
            onSelect={setCurrentQuestion}
          />
        </div>
      </div>
      <ViolationWarning maxViolations={exam.maxViolations} examId={exam.id} />
    </main>
  );
}
