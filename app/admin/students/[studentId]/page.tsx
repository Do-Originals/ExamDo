import { notFound } from "next/navigation";
import { StudentAccountActions } from "@/components/admin/StudentAccountActions";
import { StudentDetailTabs, type StudentSessionRow } from "@/components/admin/StudentDetailTabs";
import type { AnswerReviewRow } from "@/components/admin/AnswerGrid";
import type { ViolationTimelineRow } from "@/components/admin/ViolationTimeline";
import { initials } from "@/lib/utils";
import { formatDateTimeIST, formatDuration } from "@/lib/time";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import type { ExamReportData } from "@/lib/pdf";
import type { Tables } from "@/lib/supabase/types";

export const dynamic = "force-dynamic";

export default async function StudentDetailPage({ params }: { params: Promise<{ studentId: string }> }) {
  const { studentId } = await params;
  const supabase = getSupabaseAdmin();
  const { data: studentData } = await supabase.from("profiles").select("*").eq("id", studentId).single();
  const student = studentData as Tables<"profiles"> | null;

  if (!student) notFound();

  const { data: sessionsData } = await supabase
    .from("exam_sessions")
    .select("*")
    .eq("student_id", studentId)
    .order("created_at", { ascending: false });
  const sessions = (sessionsData ?? []) as Tables<"exam_sessions">[];

  const examIds = Array.from(new Set(sessions.map((session) => session.exam_id).filter(Boolean))) as string[];
  const { data: examsData } = examIds.length ? await supabase.from("exams").select("*").in("id", examIds) : { data: [] };
  const exams = (examsData ?? []) as Tables<"exams">[];
  const examMap = new Map(exams.map((exam) => [exam.id, exam]));
  const latest = sessions[0];

  const [{ data: answersData }, { data: violationsData }] = latest
    ? await Promise.all([
        supabase.from("answers").select("*").eq("session_id", latest.id),
        supabase.from("violations").select("*").eq("session_id", latest.id).order("occurred_at", { ascending: true }),
      ])
    : [{ data: [] }, { data: [] }];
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

  const sessionRows: StudentSessionRow[] = sessions.map((session) => {
    const exam = session.exam_id ? examMap.get(session.exam_id) : null;
    return {
      id: session.id,
      examTitle: exam?.title ?? "Unknown exam",
      date: session.submitted_at ?? session.created_at,
      score: session.score,
      total: session.total_marks,
      grade: session.grade,
      violations: session.violation_count ?? 0,
      timeRemainingSecs: session.time_remaining_secs,
      durationMins: exam?.duration_mins ?? 90,
    };
  });

  const latestExam = latest?.exam_id ? examMap.get(latest.exam_id) : null;
  const timeTaken = latestExam ? latestExam.duration_mins * 60 - (latest?.time_remaining_secs ?? 0) : 0;
  const reportBase: Omit<ExamReportData, "answers" | "violations"> = {
    studentName: student.full_name,
    batch: student.batch ?? "-",
    examTitle: latestExam?.title ?? "ExamDO Report",
    date: latest?.submitted_at ? formatDateTimeIST(latest.submitted_at) : formatDateTimeIST(new Date()),
    timeTaken: formatDuration(timeTaken),
    score: latest?.score ?? 0,
    total: latest?.total_marks ?? 0,
    percentage: latest?.percentage ?? 0,
    grade: latest?.grade ?? "-",
  };

  return (
    <div className="grid gap-6">
      <section className="glass-card p-6">
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div className="flex gap-4">
            <div className="grid size-16 shrink-0 place-items-center rounded-2xl bg-[image:var(--do-gradient)] font-display text-xl font-bold">
              {initials(student.full_name)}
            </div>
            <div>
              <h1 className="font-display text-4xl font-bold">{student.full_name}</h1>
              <p className="mt-2 text-sm text-[var(--text-secondary)]">
                {student.email} | {student.phone ?? "-"} | {student.batch ?? "-"} Batch
              </p>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                Joined: {student.created_at ? formatDateTimeIST(student.created_at) : "-"}
              </p>
            </div>
          </div>
          <StudentAccountActions studentId={student.id} studentName={student.full_name} email={student.email} />
        </div>
      </section>

      <StudentDetailTabs sessions={sessionRows} answers={answerRows} violations={violationRows} reportBase={reportBase} />
    </div>
  );
}
