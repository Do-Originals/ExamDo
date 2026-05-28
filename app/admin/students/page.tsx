import Link from "next/link";
import { Upload, UserPlus, Users } from "lucide-react";
import { StudentTable, type StudentTableRow } from "@/components/admin/StudentTable";
import { formatDateTimeIST } from "@/lib/time";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import type { Tables } from "@/lib/supabase/types";

export const dynamic = "force-dynamic";

export default async function StudentsPage() {
  const supabase = getSupabaseAdmin();
  const [{ data: studentsData }, { data: sessionsData }] = await Promise.all([
    supabase.from("profiles").select("*").eq("role", "student").order("created_at", { ascending: false }),
    supabase.from("exam_sessions").select("*"),
  ]);
  const students = (studentsData ?? []) as Tables<"profiles">[];
  const sessions = (sessionsData ?? []) as Tables<"exam_sessions">[];

  const rows: StudentTableRow[] = students.map((student) => {
    const studentSessions = sessions.filter((session) => session.student_id === student.id);
    const completed = studentSessions.filter((session) => session.status !== "in_progress");
    const best = Math.max(0, ...completed.map((session) => session.score ?? 0));
    const last = studentSessions
      .map((session) => session.submitted_at ?? session.started_at ?? session.created_at)
      .filter(Boolean)
      .sort()
      .at(-1);

    return {
      id: student.id,
      fullName: student.full_name,
      email: student.email,
      phone: student.phone,
      batch: student.batch,
      examsTaken: completed.length,
      bestScore: completed.length ? best.toString() : "-",
      lastActive: last ? formatDateTimeIST(last) : "-",
    };
  });

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--do-orange)]">Students</p>
          <h1 className="mt-2 font-display text-4xl font-bold">Student accounts</h1>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/admin/students/import" className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 text-sm font-semibold">
            <Upload className="size-4" aria-hidden />
            Import CSV
          </Link>
          <Link href="/admin/students/new" className="inline-flex h-11 items-center gap-2 rounded-xl bg-[image:var(--do-gradient)] px-4 text-sm font-semibold text-white">
            <UserPlus className="size-4" aria-hidden />
            New Student
          </Link>
        </div>
      </div>

      {rows.length === 0 ? (
        <section className="glass-card grid place-items-center p-10 text-center">
          <Users className="size-12 text-[var(--text-muted)]" aria-hidden />
          <h2 className="mt-4 font-display text-2xl font-bold">No students yet</h2>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">Create a student account or import a CSV.</p>
        </section>
      ) : (
        <StudentTable students={rows} />
      )}
    </div>
  );
}
