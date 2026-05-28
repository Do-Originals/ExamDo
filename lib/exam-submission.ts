import type { SupabaseClient } from "@supabase/supabase-js";
import { calculatePercentage, getGrade } from "@/lib/grading";
import type { ExamStatus, Inserts, Option, Tables } from "@/lib/supabase/types";

export class ExamSubmissionError extends Error {
  status: number;

  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

export async function gradeAndSubmitExam({
  supabase,
  sessionId,
  studentId,
  answers,
  timeRemainingSecs,
  status,
}: {
  supabase: SupabaseClient;
  sessionId: string;
  studentId: string;
  answers?: Record<string, Option | null>;
  timeRemainingSecs?: number;
  status: Extract<ExamStatus, "submitted" | "auto_submitted">;
}) {
  const { data: sessionData, error: sessionError } = await supabase
    .from("exam_sessions")
    .select("*")
    .eq("id", sessionId)
    .single();
  const session = sessionData as Tables<"exam_sessions"> | null;

  if (sessionError || !session) {
    throw new ExamSubmissionError("Session not found.", 404);
  }

  if (session.student_id !== studentId) {
    throw new ExamSubmissionError("Session does not belong to this user.", 403);
  }

  if (session.status !== "in_progress") {
    throw new ExamSubmissionError("This session has already ended.", 409);
  }

  if (!session.exam_id) {
    throw new ExamSubmissionError("Session is missing an exam.", 422);
  }

  const { data: questionsData, error: questionError } = await supabase
    .from("questions")
    .select("*")
    .eq("exam_id", session.exam_id)
    .order("order_index", { ascending: true });
  const questions = (questionsData ?? []) as Tables<"questions">[];

  if (questionError || !questions) {
    throw new ExamSubmissionError("Questions could not be loaded.", 500);
  }

  let answerMap = answers;
  if (!answerMap) {
    const { data: savedAnswersData, error: savedAnswerError } = await supabase
      .from("answers")
      .select("question_id, selected_option")
      .eq("session_id", sessionId);

    if (savedAnswerError) {
      throw new ExamSubmissionError("Saved answers could not be loaded.", 500);
    }

    const savedAnswers = (savedAnswersData ?? []) as Pick<Tables<"answers">, "question_id" | "selected_option">[];

    answerMap = Object.fromEntries(
      savedAnswers
        .filter((answer) => answer.question_id)
        .map((answer) => [answer.question_id as string, answer.selected_option]),
    );
  }

  const answerRows: Inserts<"answers">[] = questions.map((question) => {
    const selectedOption = answerMap[question.id] ?? null;
    const isCorrect = selectedOption === question.correct_option;

    return {
      session_id: sessionId,
      question_id: question.id,
      selected_option: selectedOption,
      is_correct: Boolean(selectedOption) ? isCorrect : false,
      marks_earned: isCorrect ? question.marks_per_q : 0,
    };
  });

  const score = answerRows.reduce((total, answer) => total + (answer.marks_earned ?? 0), 0);
  const total = questions.reduce((sum, question) => sum + question.marks_per_q, 0);
  const percentage = calculatePercentage(score, total);
  const grade = getGrade(score);

  const { error: answerError } = await supabase
    .from("answers")
    .upsert(answerRows, { onConflict: "session_id,question_id" });

  if (answerError) {
    throw new ExamSubmissionError("Answers could not be saved.", 500);
  }

  const { error: updateError } = await supabase
    .from("exam_sessions")
    .update({
      status,
      submitted_at: new Date().toISOString(),
      score,
      total_marks: total,
      percentage,
      grade: grade.grade,
      time_remaining_secs: timeRemainingSecs ?? session.time_remaining_secs,
    })
    .eq("id", sessionId);

  if (updateError) {
    throw new ExamSubmissionError("Session could not be submitted.", 500);
  }

  return {
    score,
    total,
    percentage,
    grade: grade.grade,
    label: grade.label,
    sessionId,
    status,
  };
}
