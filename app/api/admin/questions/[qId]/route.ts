import { NextResponse } from "next/server";
import { isRouteResponse, requireRouteRole } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { questionSchema } from "@/lib/validations";

export async function PATCH(request: Request, context: { params: Promise<{ qId: string }> }) {
  const auth = await requireRouteRole("admin");
  if (isRouteResponse(auth)) return auth.response;

  const { qId } = await context.params;
  const body: unknown = await request.json();
  const parsed = questionSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid question data.", details: parsed.error.flatten() }, { status: 422 });
  }

  const input = parsed.data;
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("questions")
    .update({
      exam_id: input.examId,
      section: input.section,
      section_label: input.sectionLabel || null,
      marks_per_q: input.marksPerQ,
      question_text: input.questionText,
      option_a: input.optionA,
      option_b: input.optionB,
      option_c: input.optionC,
      option_d: input.optionD,
      correct_option: input.correctOption,
      explanation: input.explanation || null,
      scenario_text: input.scenarioText || null,
      order_index: input.orderIndex,
      updated_at: new Date().toISOString(),
    })
    .eq("id", qId)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ success: true, question: data });
}

export async function DELETE(_request: Request, context: { params: Promise<{ qId: string }> }) {
  const auth = await requireRouteRole("admin");
  if (isRouteResponse(auth)) return auth.response;

  const { qId } = await context.params;
  const supabase = getSupabaseAdmin();
  const { error } = await supabase.from("questions").delete().eq("id", qId);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ success: true });
}
