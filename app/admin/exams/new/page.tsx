import { ExamForm } from "@/components/admin/ExamForm";

export default function NewExamPage() {
  return (
    <div className="grid gap-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--do-orange)]">New exam</p>
        <h1 className="mt-2 font-display text-4xl font-bold">Create exam</h1>
      </div>
      <ExamForm />
    </div>
  );
}
