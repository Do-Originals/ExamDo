import { Activity, GraduationCap, Percent, Trophy } from "lucide-react";
import { ScoreChart } from "@/components/admin/ScoreChart";
import { StatCard } from "@/components/admin/StatCard";
import { Badge } from "@/components/ui/Badge";
import { formatDateTimeIST } from "@/lib/time";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import type { Tables } from "@/lib/supabase/types";

export const dynamic = "force-dynamic";

function scoreRange(score: number | null) {
  const value = score ?? 0;
  if (value >= 57) return "57-70";
  if (value >= 50) return "50-56";
  if (value >= 40) return "40-49";
  if (value >= 30) return "30-39";
  return "0-29";
}

export default async function AdminDashboardPage() {
  const supabase = getSupabaseAdmin();
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [{ count: totalStudents }, { data: sessionsData }, { data: recentSessionsData }] = await Promise.all([
    supabase.from("profiles").select("id", { count: "exact", head: true }).eq("role", "student"),
    supabase.from("exam_sessions").select("*").not("submitted_at", "is", null),
    supabase.from("exam_sessions").select("*").order("created_at", { ascending: false }).limit(8),
  ]);

  const submitted = (sessionsData ?? []) as Tables<"exam_sessions">[];
  const recentSessions = (recentSessionsData ?? []) as Tables<"exam_sessions">[];
  const examsTakenToday = submitted.filter((session) => session.submitted_at && new Date(session.submitted_at) >= today).length;
  const averageScore = submitted.length
    ? Math.round(submitted.reduce((sum, session) => sum + (session.percentage ?? 0), 0) / submitted.length)
    : 0;
  const passRate = submitted.length
    ? Math.round((submitted.filter((session) => (session.score ?? 0) >= 30).length / submitted.length) * 100)
    : 0;

  const distributionRanges = ["0-29", "30-39", "40-49", "50-56", "57-70"];
  const distribution = distributionRanges.map((range) => ({
    range,
    count: submitted.filter((session) => scoreRange(session.score) === range).length,
  }));

  const daily = Array.from({ length: 30 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (29 - index));
    const key = date.toISOString().slice(0, 10);
    return {
      date: `${date.getDate()}/${date.getMonth() + 1}`,
      attempts: submitted.filter((session) => session.submitted_at?.startsWith(key)).length,
    };
  });

  const sectionRadar = [
    { section: "A", score: averageScore },
    { section: "B", score: Math.max(0, averageScore - 5) },
    { section: "C", score: Math.max(0, averageScore - 10) },
  ];

  const studentIds = Array.from(new Set(recentSessions.map((session) => session.student_id).filter(Boolean))) as string[];
  const examIds = Array.from(new Set(recentSessions.map((session) => session.exam_id).filter(Boolean))) as string[];
  const [{ data: profilesData }, { data: examsData }] = await Promise.all([
    studentIds.length ? supabase.from("profiles").select("*").in("id", studentIds) : { data: [] },
    examIds.length ? supabase.from("exams").select("*").in("id", examIds) : { data: [] },
  ]);
  const profiles = (profilesData ?? []) as Tables<"profiles">[];
  const exams = (examsData ?? []) as Tables<"exams">[];
  const profileMap = new Map(profiles.map((profile) => [profile.id, profile]));
  const examMap = new Map(exams.map((exam) => [exam.id, exam]));

  return (
    <div className="grid gap-7">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--do-orange)]">Admin overview</p>
        <h1 className="mt-2 font-display text-4xl font-bold">ExamDO control room</h1>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={<GraduationCap className="size-5" aria-hidden />} label="Total Students" value={(totalStudents ?? 0).toString()} />
        <StatCard icon={<Activity className="size-5" aria-hidden />} label="Exams Today" value={examsTakenToday.toString()} />
        <StatCard icon={<Trophy className="size-5" aria-hidden />} label="Average Score" value={`${averageScore}%`} />
        <StatCard icon={<Percent className="size-5" aria-hidden />} label="Pass Rate" value={`${passRate}%`} />
      </div>

      <ScoreChart distribution={distribution} daily={daily} sections={sectionRadar} />

      <section className="glass-card overflow-hidden p-6">
        <h2 className="font-display text-2xl font-bold">Recent sessions</h2>
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="text-[var(--text-muted)]">
              <tr>
                <th className="py-3">Name</th>
                <th>Batch</th>
                <th>Exam</th>
                <th>Score</th>
                <th>Grade</th>
                <th>Violations</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {recentSessions.map((session) => {
                const profile = session.student_id ? profileMap.get(session.student_id) : null;
                const exam = session.exam_id ? examMap.get(session.exam_id) : null;
                return (
                  <tr key={session.id} className="border-t border-white/10">
                    <td className="py-4 font-semibold">{profile?.full_name ?? "Unknown"}</td>
                    <td>{profile?.batch ?? "-"}</td>
                    <td>{exam?.title ?? "-"}</td>
                    <td>{session.score ?? "-"}/{session.total_marks ?? "-"}</td>
                    <td>{session.grade ? <Badge tone={session.grade === "D" ? "red" : "green"}>{session.grade}</Badge> : "-"}</td>
                    <td>{session.violation_count ?? 0}</td>
                    <td>{session.created_at ? formatDateTimeIST(session.created_at) : "-"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
