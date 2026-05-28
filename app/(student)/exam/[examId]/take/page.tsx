import { redirect } from "next/navigation";
import { ExamShell } from "@/components/exam/ExamShell";
import { getCurrentUserProfile } from "@/lib/auth";
import type { ExamQuestionView } from "@/lib/exam-types";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Option, Tables } from "@/lib/supabase/types";

export const dynamic = "force-dynamic";

function shuffleQuestions(questions: ExamQuestionView[]) {
  return [...questions].sort(() => Math.random() - 0.5);
}

export default async function TakeExamPage({ params }: { params: Promise<{ examId: string }> }) {
  const { examId } = await params;
  const current = await getCurrentUserProfile();
  if (!current) redirect("/login");

  const supabase = await createSupabaseServerClient();
  const { data: examData } = await supabase.from("exams").select("*").eq("id", examId).eq("is_active", true).single();
  const exam = examData as Tables<"exams"> | null;
  if (!exam) redirect("/");

  const { data: sessionData } = await supabase
    .from("exam_sessions")
    .select("*")
    .eq("exam_id", examId)
    .eq("student_id", current.user.id)
    .eq("status", "in_progress")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  const session = sessionData as Tables<"exam_sessions"> | null;

  if (!session) redirect(`/exam/${examId}/instructions`);

  const { data: questionsData } = await supabase
    .from("questions")
    .select("id, section, section_label, marks_per_q, question_text, option_a, option_b, option_c, option_d, scenario_text, order_index")
    .eq("exam_id", examId)
    .order("order_index", { ascending: true });
  const questions = (questionsData ?? []) as Tables<"questions">[];

  const { data: savedAnswersData } = await supabase
    .from("answers")
    .select("question_id, selected_option")
    .eq("session_id", session.id);
  const savedAnswers = (savedAnswersData ?? []) as Pick<Tables<"answers">, "question_id" | "selected_option">[];

  const initialAnswers = Object.fromEntries(
    savedAnswers
      .filter((answer) => answer.question_id)
      .map((answer) => [answer.question_id as string, answer.selected_option as Option | null]),
  );

  const mappedQuestions: ExamQuestionView[] = questions.map((question) => ({
    id: question.id,
    section: question.section,
    sectionLabel: question.section_label ?? `Section ${question.section}`,
    marksPerQ: question.marks_per_q,
    questionText: question.question_text,
    scenarioText: question.scenario_text,
    orderIndex: question.order_index ?? 0,
    options: [
      { key: "A", text: question.option_a },
      { key: "B", text: question.option_b },
      { key: "C", text: question.option_c },
      { key: "D", text: question.option_d },
    ],
  }));

  const runtimeQuestions = exam.shuffle_questions ? shuffleQuestions(mappedQuestions) : mappedQuestions;

  return (
    <ExamShell
      exam={{
        id: exam.id,
        title: exam.title,
        description: exam.description,
        durationMins: exam.duration_mins,
        totalMarks: exam.total_marks,
        maxViolations: exam.max_violations ?? 3,
      }}
      session={{
        id: session.id,
        timeRemainingSecs: session.time_remaining_secs,
        violationCount: session.violation_count ?? 0,
      }}
      questions={runtimeQuestions}
      initialAnswers={initialAnswers}
    />
  );
}
