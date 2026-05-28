import { QuestionForm } from "@/components/admin/QuestionForm";

export default async function NewQuestionPage({ params }: { params: Promise<{ examId: string }> }) {
  const { examId } = await params;

  return (
    <div className="grid gap-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--do-orange)]">New question</p>
        <h1 className="mt-2 font-display text-4xl font-bold">Add question</h1>
      </div>
      <QuestionForm examId={examId} />
    </div>
  );
}
