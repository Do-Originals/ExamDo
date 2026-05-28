import { NextResponse } from "next/server";
import { isRouteResponse, requireRouteRole } from "@/lib/auth";
import { examSchema } from "@/lib/validations";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

export async function POST(request: Request) {
  const auth = await requireRouteRole("admin");
  if (isRouteResponse(auth)) return auth.response;

  const body: unknown = await request.json();
  const parsed = examSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid exam data.", details: parsed.error.flatten() }, { status: 422 });
  }

  const supabase = getSupabaseAdmin();
  const input = parsed.data;
  const { data, error } = await supabase
    .from("exams")
    .insert({
      title: input.title,
      description: input.description || null,
      duration_mins: input.durationMins,
      total_marks: input.totalMarks,
      passing_marks: input.passingMarks,
      is_active: input.isActive,
      shuffle_questions: input.shuffleQuestions,
      max_violations: input.maxViolations,
      created_by: auth.user.id,
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ success: true, exam: data });
}
