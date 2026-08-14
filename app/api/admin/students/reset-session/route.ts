import { NextResponse } from "next/server";
import { isRouteResponse, requireRouteRole } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { deleteStudentSchema } from "@/lib/validations";

export async function POST(request: Request) {
  const auth = await requireRouteRole("admin");
  if (isRouteResponse(auth)) return auth.response;

  const body: unknown = await request.json();
  const parsed = deleteStudentSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request." }, { status: 422 });
  }

  const supabaseAdmin = getSupabaseAdmin();
  
  // Delete the exam session(s) for the student.
  // Because answers and violations cascade on delete, this effectively resets their attempt.
  const { error } = await supabaseAdmin
    .from("exam_sessions")
    .delete()
    .eq("student_id", parsed.data.studentId);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ success: true });
}
