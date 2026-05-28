import Link from "next/link";
import { FileText, Plus } from "lucide-react";
import { ExamTable } from "@/components/admin/ExamTable";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import type { Tables } from "@/lib/supabase/types";

export const dynamic = "force-dynamic";

export default async function ExamsPage() {
  const supabase = getSupabaseAdmin();
  const { data: examsData } = await supabase.from("exams").select("*").order("created_at", { ascending: false });
  const exams = (examsData ?? []) as Tables<"exams">[];

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--do-orange)]">Exam management</p>
          <h1 className="mt-2 font-display text-4xl font-bold">Exams</h1>
        </div>
        <Link href="/admin/exams/new" className="inline-flex h-11 items-center gap-2 rounded-xl bg-[image:var(--do-gradient)] px-4 text-sm font-semibold text-white">
          <Plus className="size-4" aria-hidden />
          Create Exam
        </Link>
      </div>

      {exams.length === 0 ? (
        <section className="glass-card grid place-items-center p-10 text-center">
          <FileText className="size-12 text-[var(--text-muted)]" aria-hidden />
          <h2 className="mt-4 font-display text-2xl font-bold">No exams created</h2>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">Create the first exam and add questions.</p>
        </section>
      ) : (
        <ExamTable exams={exams} />
      )}
    </div>
  );
}
