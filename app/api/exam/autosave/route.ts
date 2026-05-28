import { NextResponse } from "next/server";
import { isRouteResponse, requireRouteRole } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Inserts, Tables } from "@/lib/supabase/types";
import { autosaveSchema } from "@/lib/validations";

export async function POST(request: Request) {
  const auth = await requireRouteRole("student");
  if (isRouteResponse(auth)) return auth.response;

  const body: unknown = await request.json();
  const parsed = autosaveSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid autosave payload." }, { status: 422 });
  }

  const input = parsed.data;
  const supabase = await createSupabaseServerClient();

  const { data: sessionData, error: sessionError } = await supabase
    .from("exam_sessions")
    .select("id, student_id, status")
    .eq("id", input.sessionId)
    .single();
  const session = sessionData as Pick<Tables<"exam_sessions">, "id" | "student_id" | "status"> | null;

  if (sessionError || !session) {
    return NextResponse.json({ error: "Session not found." }, { status: 404 });
  }

  if (session.student_id !== auth.user.id || session.status !== "in_progress") {
    return NextResponse.json({ error: "Autosave is not available for this session." }, { status: 403 });
  }

  const rows: Inserts<"answers">[] = Object.entries(input.answers).map(([questionId, selectedOption]) => ({
    session_id: input.sessionId,
    question_id: questionId,
    selected_option: selectedOption,
  }));

  if (rows.length > 0) {
    const { error: answerError } = await supabase.from("answers").upsert(rows, { onConflict: "session_id,question_id" });
    if (answerError) {
      return NextResponse.json({ error: answerError.message }, { status: 400 });
    }
  }

  const { error: updateError } = await supabase
    .from("exam_sessions")
    .update({ time_remaining_secs: input.timeRemainingSecs })
    .eq("id", input.sessionId);

  if (updateError) {
    return NextResponse.json({ error: updateError.message }, { status: 400 });
  }

  return NextResponse.json({ success: true });
}
