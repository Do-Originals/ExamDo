import { notFound } from "next/navigation";
import { QuestionForm } from "@/components/admin/QuestionForm";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import type { Tables } from "@/lib/supabase/types";

export const dynamic = "force-dynamic";

export default async function EditQuestionPage({
  params,
}: {
  params: Promise<{ examId: string; qId: string }>;
}) {
  const { examId, qId } = await params;
  const supabase = getSupabaseAdmin();
  const { data: questionData } = await supabase.from("questions").select("*").eq("id", qId).single();
  const question = questionData as Tables<"questions"> | null;

  if (!question) notFound();

  return (
    <div className="grid gap-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--do-orange)]">Edit question</p>
        <h1 className="mt-2 font-display text-4xl font-bold">Question setup</h1>
      </div>
      <QuestionForm
        examId={examId}
        qId={qId}
        initial={{
          examId,
          section: question.section,
          sectionLabel: question.section_label ?? "",
          marksPerQ: question.marks_per_q,
          questionText: question.question_text,
          optionA: question.option_a,
          optionB: question.option_b,
          optionC: question.option_c,
          optionD: question.option_d,
          correctOption: question.correct_option,
          explanation: question.explanation ?? "",
          scenarioText: question.scenario_text ?? "",
          orderIndex: question.order_index ?? 0,
        }}
      />
    </div>
  );
}
