import Link from "next/link";
import { Award, CheckCircle2, ShieldAlert } from "lucide-react";
import { DoLogo } from "@/components/brand/DoLogo";
import { Badge } from "@/components/ui/Badge";
import { getCurrentUserProfile } from "@/lib/auth";
import { formatDateTimeIST } from "@/lib/time";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Tables } from "@/lib/supabase/types";

export const dynamic = "force-dynamic";

export default async function ResultPage({
  params,
  searchParams,
}: {
  params: Promise<{ examId: string }>;
  searchParams: Promise<{ session?: string }>;
}) {
  const { examId } = await params;
  const { session: sessionId } = await searchParams;
  const current = await getCurrentUserProfile();
  const supabase = await createSupabaseServerClient();

  const query = supabase
    .from("exam_sessions")
    .select("*, exams(title)")
    .eq("exam_id", examId)
    .eq("student_id", current?.user.id ?? "");

  const { data: sessionData } = sessionId
    ? await query.eq("id", sessionId).single()
    : await query.order("created_at", { ascending: false }).limit(1).single();
  const session = sessionData as Tables<"exam_sessions"> | null;

  if (!session) {
    return (
      <main className="grid min-h-screen place-items-center px-6">
        <section className="glass-card max-w-lg p-8 text-center">
          <h1 className="font-display text-3xl font-bold">Result unavailable</h1>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">Your exam result is not ready yet.</p>
          <Link className="mt-6 inline-flex text-sm font-semibold text-[var(--do-orange)]" href="/">
            Back to exams
          </Link>
        </section>
      </main>
    );
  }

  const score = session.score ?? 0;
  const total = session.total_marks ?? 0;
  const percentage = session.percentage ?? 0;

  return (
    <main className="min-h-screen px-6 py-6">
      <div className="mx-auto max-w-4xl">
        <DoLogo />
        <section className="glass-card mt-8 p-8 text-center">
          <Award className="mx-auto size-14 text-[var(--do-orange)]" aria-hidden />
          <Badge className="mt-5" tone={session.status === "auto_submitted" ? "red" : "green"}>
            {session.status === "auto_submitted" ? "Auto-submitted" : "Submitted"}
          </Badge>
          <h1 className="mt-4 font-display text-4xl font-bold">Exam complete</h1>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            Submitted {session.submitted_at ? formatDateTimeIST(session.submitted_at) : "recently"}
          </p>

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
              <p className="text-sm text-[var(--text-secondary)]">Score</p>
              <p className="mt-2 font-mono text-3xl font-bold">{score}/{total}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
              <p className="text-sm text-[var(--text-secondary)]">Percentage</p>
              <p className="mt-2 font-mono text-3xl font-bold">{Math.round(percentage)}%</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
              <p className="text-sm text-[var(--text-secondary)]">Grade</p>
              <p className="mt-2 font-mono text-3xl font-bold">{session.grade ?? "-"}</p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap justify-center gap-3 text-sm text-[var(--text-secondary)]">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/[0.04] px-3 py-1.5">
              <ShieldAlert className="size-4" aria-hidden />
              {session.violation_count ?? 0} violations
            </span>
            <span className="inline-flex items-center gap-2 rounded-full bg-white/[0.04] px-3 py-1.5">
              <CheckCircle2 className="size-4" aria-hidden />
              Do Originals
            </span>
          </div>

          <Link
            href="/"
            className="mt-8 inline-flex h-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] px-4 text-sm font-semibold text-[var(--text-primary)]"
          >
            Back to active exams
          </Link>
        </section>
      </div>
    </main>
  );
}
