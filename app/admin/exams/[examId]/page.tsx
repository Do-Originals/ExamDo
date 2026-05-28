import Link from "next/link";
import { notFound } from "next/navigation";
import { ListChecks } from "lucide-react";
import { ExamForm } from "@/components/admin/ExamForm";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import type { Tables } from "@/lib/supabase/types";

export const dynamic = "force-dynamic";

export default async function EditExamPage({ params }: { params: Promise<{ examId: string }> }) {
  const { examId } = await params;
  const supabase = getSupabaseAdmin();
  const { data: examData } = await supabase.from("exams").select("*").eq("id", examId).single();
  const exam = examData as Tables<"exams"> | null;

  if (!exam) notFound();

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--do-orange)]">Edit exam</p>
          <h1 className="mt-2 font-display text-4xl font-bold">{exam.title}</h1>
        </div>
        <Link href={`/admin/exams/${exam.id}/questions`} className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 text-sm font-semibold">
          <ListChecks className="size-4" aria-hidden />
          Questions
        </Link>
      </div>
      <ExamForm
        examId={exam.id}
        initial={{
          title: exam.title,
          description: exam.description ?? "",
          durationMins: exam.duration_mins,
          totalMarks: exam.total_marks,
          passingMarks: exam.passing_marks,
          isActive: Boolean(exam.is_active),
          shuffleQuestions: Boolean(exam.shuffle_questions),
          maxViolations: exam.max_violations ?? 3,
        }}
      />
    </div>
  );
}
