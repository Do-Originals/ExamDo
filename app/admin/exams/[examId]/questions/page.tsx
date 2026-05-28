import Link from "next/link";
import { notFound } from "next/navigation";
import { Plus } from "lucide-react";
import { QuestionList } from "@/components/admin/QuestionList";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import type { Tables } from "@/lib/supabase/types";

export const dynamic = "force-dynamic";

export default async function QuestionsPage({ params }: { params: Promise<{ examId: string }> }) {
  const { examId } = await params;
  const supabase = getSupabaseAdmin();
  const [{ data: examData }, { data: questionsData }] = await Promise.all([
    supabase.from("exams").select("*").eq("id", examId).single(),
    supabase.from("questions").select("*").eq("exam_id", examId).order("order_index", { ascending: true }),
  ]);
  const exam = examData as Tables<"exams"> | null;
  const questions = (questionsData ?? []) as Tables<"questions">[];

  if (!exam) notFound();

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--do-orange)]">Question bank</p>
          <h1 className="mt-2 font-display text-4xl font-bold">{exam.title}</h1>
        </div>
        <Link href={`/admin/exams/${exam.id}/questions/new`} className="inline-flex h-11 items-center gap-2 rounded-xl bg-[image:var(--do-gradient)] px-4 text-sm font-semibold text-white">
          <Plus className="size-4" aria-hidden />
          Add Question
        </Link>
      </div>
      <QuestionList examId={exam.id} questions={questions} />
    </div>
  );
}
