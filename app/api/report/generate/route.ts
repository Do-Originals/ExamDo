import { NextResponse } from "next/server";
import { isRouteResponse, requireRouteRole } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const auth = await requireRouteRole("admin");
  if (isRouteResponse(auth)) return auth.response;

  const url = new URL(request.url);
  const sessionId = url.searchParams.get("sessionId");

  if (!sessionId) {
    return NextResponse.json({ error: "sessionId is required." }, { status: 422 });
  }

  const supabase = await createSupabaseServerClient();
  const { data: session, error } = await supabase
    .from("exam_sessions")
    .select("*, profiles(*), exams(*)")
    .eq("id", sessionId)
    .single();

  if (error || !session) {
    return NextResponse.json({ error: "Session report data not found." }, { status: 404 });
  }

  const { data: answers } = await supabase.from("answers").select("*, questions(*)").eq("session_id", sessionId);
  const { data: violations } = await supabase.from("violations").select("*").eq("session_id", sessionId);

  return NextResponse.json({ session, answers: answers ?? [], violations: violations ?? [] });
}
