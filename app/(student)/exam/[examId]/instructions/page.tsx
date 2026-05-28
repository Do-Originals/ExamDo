import Link from "next/link";
import { AlertTriangle, CheckCircle2, Clock, ShieldCheck } from "lucide-react";
import { DoLogo } from "@/components/brand/DoLogo";
import { Badge } from "@/components/ui/Badge";
import { getCurrentUserProfile } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Tables } from "@/lib/supabase/types";
import { StartExamButton } from "./StartExamButton";

export const dynamic = "force-dynamic";

export default async function InstructionsPage({ params }: { params: Promise<{ examId: string }> }) {
  const { examId } = await params;
  const current = await getCurrentUserProfile();
  const supabase = await createSupabaseServerClient();

  const { data: examData } = await supabase.from("exams").select("*").eq("id", examId).eq("is_active", true).single();
  const exam = examData as Tables<"exams"> | null;
  const { data: sessionData } = current
    ? await supabase
        .from("exam_sessions")
        .select("*")
        .eq("exam_id", examId)
        .eq("student_id", current.user.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle()
    : { data: null };
  const session = sessionData as Tables<"exam_sessions"> | null;

  if (!exam) {
    return (
      <main className="grid min-h-screen place-items-center px-6">
        <section className="glass-card max-w-lg p-8 text-center">
          <AlertTriangle className="mx-auto size-10 text-[var(--warning)]" aria-hidden />
          <h1 className="mt-4 font-display text-3xl font-bold">Exam unavailable</h1>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">This exam is not active right now.</p>
          <Link className="mt-6 inline-flex text-sm font-semibold text-[var(--do-orange)]" href="/">
            Back to exams
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen px-6 py-6">
      <div className="mx-auto max-w-5xl">
        <DoLogo />
        <section className="glass-card mt-8 p-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <Badge tone="orange">Proctored exam</Badge>
              <h1 className="mt-4 font-display text-4xl font-bold">{exam.title}</h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--text-secondary)]">
                {exam.description ?? "Read the instructions carefully before entering fullscreen mode."}
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
              <p className="flex items-center gap-2 font-mono text-lg font-bold">
                <Clock className="size-5 text-[var(--do-orange)]" aria-hidden />
                {exam.duration_mins} mins
              </p>
              <p className="mt-2 text-sm text-[var(--text-secondary)]">{exam.total_marks} marks</p>
            </div>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {[
              "Stay in fullscreen for the full exam.",
              "Do not switch tabs, copy, paste, print, or use shortcuts.",
              `${exam.max_violations ?? 3} violations will auto-submit your exam.`,
            ].map((item) => (
              <div key={item} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <ShieldCheck className="size-5 text-[var(--success)]" aria-hidden />
                <p className="mt-3 text-sm text-[var(--text-secondary)]">{item}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            {session?.status === "submitted" || session?.status === "auto_submitted" ? (
              <Link
                href={`/exam/${exam.id}/result?session=${session.id}`}
                className="inline-flex h-11 items-center justify-center rounded-xl bg-[var(--success)] px-4 text-sm font-semibold text-white"
              >
                <CheckCircle2 className="mr-2 size-4" aria-hidden />
                View Result
              </Link>
            ) : session?.status === "in_progress" ? (
              <Link
                href={`/exam/${exam.id}/take`}
                className="inline-flex h-11 items-center justify-center rounded-xl bg-[var(--warning)] px-4 text-sm font-semibold text-black"
              >
                Resume Exam
              </Link>
            ) : (
              <StartExamButton examId={exam.id} />
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
