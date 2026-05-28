import Link from "next/link";
import { BookOpenCheck, CircleCheck, Clock, FileQuestion } from "lucide-react";
import { DoLogo } from "@/components/brand/DoLogo";
import { SignOutButton } from "@/components/SignOutButton";
import { Badge } from "@/components/ui/Badge";
import { getCurrentUserProfile } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { ExamStatus, Tables } from "@/lib/supabase/types";

export const dynamic = "force-dynamic";

type StudentSession = Pick<Tables<"exam_sessions">, "id" | "exam_id" | "status" | "score" | "total_marks">;

function ctaForStatus(examId: string, session: StudentSession | undefined) {
  if (!session) {
    return { href: `/exam/${examId}/instructions`, label: "Start Exam", tone: "primary" as const };
  }

  if (session.status === "in_progress") {
    return { href: `/exam/${examId}/take`, label: "Resume Exam", tone: "warning" as const };
  }

  return { href: `/exam/${examId}/result?session=${session.id}`, label: "View Result", tone: "success" as const };
}

function statusBadge(status: ExamStatus | null | undefined) {
  if (!status) return <Badge tone="gray">Not started</Badge>;
  if (status === "in_progress") return <Badge tone="amber">In progress</Badge>;
  if (status === "submitted") return <Badge tone="green">Submitted</Badge>;
  if (status === "auto_submitted") return <Badge tone="red">Auto-submitted</Badge>;
  return <Badge tone="gray">Ended</Badge>;
}

export default async function StudentHomePage() {
  const current = await getCurrentUserProfile();
  const supabase = await createSupabaseServerClient();

  const { data: examsData } = await supabase
    .from("exams")
    .select("*")
    .eq("is_active", true)
    .order("created_at", { ascending: false });
  const exams = (examsData ?? []) as Tables<"exams">[];

  const examIds = exams.map((exam) => exam.id);
  const { data: sessionsData } =
    current && examIds.length > 0
      ? await supabase
          .from("exam_sessions")
          .select("id, exam_id, status, score, total_marks")
          .eq("student_id", current.user.id)
          .in("exam_id", examIds)
          .order("created_at", { ascending: false })
      : { data: [] };
  const sessions = (sessionsData ?? []) as StudentSession[];

  const sessionByExam = new Map<string, StudentSession>();
  sessions.forEach((session) => {
    if (session.exam_id && !sessionByExam.has(session.exam_id)) {
      sessionByExam.set(session.exam_id, session);
    }
  });

  return (
    <main className="min-h-screen px-6 py-6">
      <div className="mx-auto max-w-6xl">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <DoLogo />
          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="font-semibold">{current?.profile.full_name}</p>
              <p className="text-xs text-[var(--text-muted)]">{current?.profile.batch ?? "Student"}</p>
            </div>
            <SignOutButton />
          </div>
        </header>

        <section className="mt-10">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--do-orange)]">Active exams</p>
            <h1 className="mt-2 font-display text-4xl font-bold">Ready when your teacher goes live.</h1>
          </div>

          {exams.length === 0 ? (
            <div className="glass-card mt-8 grid place-items-center p-10 text-center">
              <FileQuestion className="size-12 text-[var(--text-muted)]" aria-hidden />
              <h2 className="mt-4 font-display text-2xl font-bold">No exams available right now.</h2>
              <p className="mt-2 text-sm text-[var(--text-secondary)]">
                Please check back later or contact your teacher.
              </p>
            </div>
          ) : (
            <div className="mt-8 grid gap-5 md:grid-cols-2">
              {exams.map((exam) => {
                const session = sessionByExam.get(exam.id);
                const cta = ctaForStatus(exam.id, session);
                return (
                  <article key={exam.id} className="glass-card p-6">
                    <div className="flex items-start justify-between gap-3">
                      <BookOpenCheck className="size-9 text-[var(--do-orange)]" aria-hidden />
                      {statusBadge(session?.status)}
                    </div>
                    <h2 className="mt-5 font-display text-2xl font-bold">{exam.title}</h2>
                    <p className="mt-2 min-h-10 text-sm text-[var(--text-secondary)]">
                      {exam.description ?? "Digital marketing skills assessment."}
                    </p>
                    <div className="mt-5 flex flex-wrap gap-3 text-xs text-[var(--text-secondary)]">
                      <span className="inline-flex items-center gap-2 rounded-full bg-white/[0.04] px-3 py-1.5">
                        <Clock className="size-3.5" aria-hidden />
                        {exam.duration_mins} mins
                      </span>
                      <span className="inline-flex items-center gap-2 rounded-full bg-white/[0.04] px-3 py-1.5">
                        <CircleCheck className="size-3.5" aria-hidden />
                        {exam.total_marks} marks
                      </span>
                    </div>
                    <Link
                      href={cta.href}
                      className={`mt-6 inline-flex h-11 w-full items-center justify-center rounded-xl px-4 text-sm font-semibold ${
                        cta.tone === "warning"
                          ? "bg-[var(--warning)] text-black"
                          : cta.tone === "success"
                            ? "bg-[var(--success)] text-white"
                            : "bg-[image:var(--do-gradient)] text-white"
                      }`}
                    >
                      {cta.label}
                    </Link>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
