import { NextResponse } from "next/server";
import { z } from "zod";
import { isRouteResponse, requireRouteRole } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Tables } from "@/lib/supabase/types";

const startExamSchema = z.object({
  examId: z.string().uuid(),
});

export async function POST(request: Request) {
  const auth = await requireRouteRole("student");
  if (isRouteResponse(auth)) return auth.response;

  const body: unknown = await request.json();
  const parsed = startExamSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid exam start request." }, { status: 422 });
  }

  const supabase = await createSupabaseServerClient();
  const { data: examData, error: examError } = await supabase
    .from("exams")
    .select("*")
    .eq("id", parsed.data.examId)
    .eq("is_active", true)
    .single();
  const exam = examData as Tables<"exams"> | null;

  if (examError || !exam) {
    return NextResponse.json({ error: "Active exam not found." }, { status: 404 });
  }

  const { data: existingData } = await supabase
    .from("exam_sessions")
    .select("*")
    .eq("exam_id", exam.id)
    .eq("student_id", auth.user.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  const existing = existingData as Tables<"exam_sessions"> | null;

  if (existing) {
    return NextResponse.json({
      sessionId: existing.id,
      status: existing.status,
    });
  }

  const forwardedFor = request.headers.get("x-forwarded-for");
  const ipAddress = forwardedFor?.split(",")[0]?.trim() ?? null;
  const userAgent = request.headers.get("user-agent");

  const { data: sessionData, error: sessionError } = await supabase
    .from("exam_sessions")
    .insert({
      exam_id: exam.id,
      student_id: auth.user.id,
      status: "in_progress",
      total_marks: exam.total_marks,
      time_remaining_secs: exam.duration_mins * 60,
      ip_address: ipAddress,
      user_agent: userAgent,
    })
    .select("*")
    .single();
  const session = sessionData as Tables<"exam_sessions"> | null;

  if (sessionError || !session) {
    return NextResponse.json({ error: sessionError?.message ?? "Exam session could not be started." }, { status: 400 });
  }

  return NextResponse.json({ sessionId: session.id, status: session.status });
}
