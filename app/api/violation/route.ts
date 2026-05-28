import { NextResponse } from "next/server";
import { isRouteResponse, requireRouteRole } from "@/lib/auth";
import { ExamSubmissionError, gradeAndSubmitExam } from "@/lib/exam-submission";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Json, Tables } from "@/lib/supabase/types";
import { violationSchema } from "@/lib/validations";

export async function POST(request: Request) {
  const auth = await requireRouteRole("student");
  if (isRouteResponse(auth)) return auth.response;

  const body: unknown = await request.json();
  const parsed = violationSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid violation payload." }, { status: 422 });
  }

  const input = parsed.data;
  const supabase = await createSupabaseServerClient();

  const { data: sessionData, error: sessionError } = await supabase
    .from("exam_sessions")
    .select("*")
    .eq("id", input.sessionId)
    .single();
  const session = sessionData as Tables<"exam_sessions"> | null;

  if (sessionError || !session) {
    return NextResponse.json({ error: "Session not found." }, { status: 404 });
  }

  if (session.student_id !== auth.user.id) {
    return NextResponse.json({ error: "Session does not belong to this user." }, { status: 403 });
  }

  const { count: existingCount } = await supabase
    .from("violations")
    .select("id", { count: "exact", head: true })
    .eq("session_id", input.sessionId);

  if ((existingCount ?? 0) >= 100) {
    return NextResponse.json({ error: "Violation rate limit exceeded." }, { status: 429 });
  }

  const { error: insertError } = await supabase.from("violations").insert({
    session_id: input.sessionId,
    violation_type: input.type,
    occurred_at: input.occurred_at ?? new Date().toISOString(),
    metadata: (input.metadata ?? null) as Json | null,
  });

  if (insertError) {
    return NextResponse.json({ error: insertError.message }, { status: 400 });
  }

  const totalViolations = (existingCount ?? 0) + 1;
  await supabase.from("exam_sessions").update({ violation_count: totalViolations }).eq("id", input.sessionId);

  if (session.exam_id && session.status === "in_progress") {
    const { data: examData } = await supabase.from("exams").select("max_violations").eq("id", session.exam_id).single();
    const exam = examData as Pick<Tables<"exams">, "max_violations"> | null;
    const maxViolations = exam?.max_violations ?? 3;

    if (totalViolations >= maxViolations) {
      try {
        const result = await gradeAndSubmitExam({
          supabase,
          sessionId: input.sessionId,
          studentId: auth.user.id,
          status: "auto_submitted",
        });

        return NextResponse.json({ success: true, count: totalViolations, autoSubmitted: true, result });
      } catch (error) {
        if (error instanceof ExamSubmissionError && error.status !== 409) {
          return NextResponse.json({ error: error.message }, { status: error.status });
        }
      }
    }
  }

  return NextResponse.json({ success: true, count: totalViolations, autoSubmitted: false });
}
