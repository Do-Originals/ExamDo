import { NextResponse } from "next/server";
import { isRouteResponse, requireRouteRole } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { examSchema } from "@/lib/validations";

const updateExamSchema = examSchema.partial().extend({
  isActive: examSchema.shape.isActive.optional(),
});

export async function PATCH(request: Request, context: { params: Promise<{ examId: string }> }) {
  const auth = await requireRouteRole("admin");
  if (isRouteResponse(auth)) return auth.response;

  const { examId } = await context.params;
  const body: unknown = await request.json();
  const parsed = updateExamSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid exam data." }, { status: 422 });
  }

  const input = parsed.data;
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("exams")
    .update({
      title: input.title,
      description: input.description,
      duration_mins: input.durationMins,
      total_marks: input.totalMarks,
      passing_marks: input.passingMarks,
      is_active: input.isActive,
      shuffle_questions: input.shuffleQuestions,
      max_violations: input.maxViolations,
      updated_at: new Date().toISOString(),
    })
    .eq("id", examId)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ success: true, exam: data });
}

export async function DELETE(_request: Request, context: { params: Promise<{ examId: string }> }) {
  const auth = await requireRouteRole("admin");
  if (isRouteResponse(auth)) return auth.response;

  const { examId } = await context.params;
  const supabase = getSupabaseAdmin();
  const { error } = await supabase.from("exams").delete().eq("id", examId);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ success: true });
}
