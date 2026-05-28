import { NextResponse } from "next/server";
import { isRouteResponse, requireRouteRole } from "@/lib/auth";
import { ExamSubmissionError, gradeAndSubmitExam } from "@/lib/exam-submission";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { submitExamSchema } from "@/lib/validations";

export async function POST(request: Request) {
  const auth = await requireRouteRole("student");
  if (isRouteResponse(auth)) return auth.response;

  const body: unknown = await request.json();
  const parsed = submitExamSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid submit payload.", details: parsed.error.flatten() }, { status: 422 });
  }

  const input = parsed.data;
  const supabase = await createSupabaseServerClient();

  try {
    const result = await gradeAndSubmitExam({
      supabase,
      sessionId: input.sessionId,
      studentId: auth.user.id,
      answers: input.answers,
      timeRemainingSecs: input.timeRemainingSecs,
      status: input.reason ? "auto_submitted" : "submitted",
    });

    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof ExamSubmissionError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }

    return NextResponse.json({ error: "Exam could not be submitted." }, { status: 500 });
  }
}
