import Link from "next/link";
import { notFound } from "next/navigation";
import { AnswerGrid, type AnswerReviewRow } from "@/components/admin/AnswerGrid";
import { ReportDownloadButton } from "@/components/admin/ReportDownloadButton";
import { ViolationTimeline, type ViolationTimelineRow } from "@/components/admin/ViolationTimeline";
import { Badge } from "@/components/ui/Badge";
import { formatDateTimeIST, formatDuration } from "@/lib/time";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import type { ExamReportData } from "@/lib/pdf";
import type { Tables } from "@/lib/supabase/types";

export const dynamic = "force-dynamic";

export default async function SessionDetailPage({ params }: { params: Promise<{ sessionId: string }> }) {
  const { sessionId } = await params;
  const supabase = getSupabaseAdmin();
  const { data: sessionData } = await supabase.from("exam_sessions").select("*").eq("id", sessionId).single();
  const session = sessionData as Tables<"exam_sessions"> | null;

  if (!session) notFound();

  const [{ data: studentData }, { data: examData }, { data: answersData }, { data: violationsData }] = await Promise.all([
    session.student_id ? supabase.from("profiles").select("*").eq("id", session.student_id).single() : { data: null },
    session.exam_id ? supabase.from("exams").select("*").eq("id", session.exam_id).single() : { data: null },
    supabase.from("answers").select("*").eq("session_id", sessionId),
    supabase.from("violations").select("*").eq("session_id", sessionId).order("occurred_at", { ascending: true }),
  ]);
  const student = studentData as Tables<"profiles"> | null;
  const exam = examData as Tables<"exams"> | null;
  const answers = (answersData ?? []) as Tables<"answers">[];
  const violations = (violationsData ?? []) as Tables<"violations">[];

  const questionIds = Array.from(new Set(answers.map((answer) => answer.question_id).filter(Boolean))) as string[];
  const { data: questionsData } = questionIds.length ? await supabase.from("questions").select("*").in("id", questionIds) : { data: [] };
  const questions = (questionsData ?? []) as Tables<"questions">[];
  const questionMap = new Map(questions.map((question) => [question.id, question]));

  const answerRows: AnswerReviewRow[] = answers.map((answer, index) => {
    const question = answer.question_id ? questionMap.get(answer.question_id) : null;
    return {
      questionNumber: index + 1,
      questionText: question?.question_text ?? "Question unavailable",
      selectedOption: answer.selected_option,
      correctOption: question?.correct_option ?? "A",
      isCorrect: answer.is_correct,
      explanation: question?.explanation ?? null,
    };
  });

  const violationRows: ViolationTimelineRow[] = violations.map((violation) => ({
    id: violation.id,
    violationType: violation.violation_type,
    occurredAt: violation.occurred_at,
  }));

  const timeTaken = (exam?.duration_mins ?? 90) * 60 - (session.time_remaining_secs ?? 0);
  const report: ExamReportData = {
    studentName: student?.full_name ?? "Unknown student",
    batch: student?.batch ?? "-",
    examTitle: exam?.title ?? "ExamDO Report",
    date: session.submitted_at ? formatDateTimeIST(session.submitted_at) : formatDateTimeIST(new Date()),
    timeTaken: formatDuration(timeTaken),
    score: session.score ?? 0,
    total: session.total_marks ?? 0,
    percentage: session.percentage ?? 0,
    grade: session.grade ?? "-",
    answers: answerRows,
    violations: violationRows,
  };

  return (
    <div className="grid gap-6">
      <section className="glass-card p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <Link href={student ? `/admin/students/${student.id}` : "/admin/dashboard"} className="text-sm font-semibold text-[var(--do-orange)]">
              Back to student
            </Link>
            <h1 className="mt-3 font-display text-4xl font-bold">{student?.full_name ?? "Session"}</h1>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">{exam?.title ?? "Unknown exam"}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Badge tone={session.status === "auto_submitted" ? "red" : "green"}>{session.status ?? "submitted"}</Badge>
              <Badge tone="gray">{session.score ?? 0}/{session.total_marks ?? 0}</Badge>
              <Badge tone="amber">{session.violation_count ?? 0} violations</Badge>
            </div>
          </div>
          <ReportDownloadButton report={report} />
        </div>
      </section>

      <AnswerGrid answers={answerRows} />
      <ViolationTimeline violations={violationRows} />
    </div>
  );
}
