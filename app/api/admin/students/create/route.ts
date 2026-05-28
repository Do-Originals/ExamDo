import { NextResponse } from "next/server";
import { isRouteResponse, requireRouteRole } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { createStudentSchema } from "@/lib/validations";

export async function POST(request: Request) {
  const auth = await requireRouteRole("admin");
  if (isRouteResponse(auth)) return auth.response;

  const body: unknown = await request.json();
  const parsed = createStudentSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid student data.", details: parsed.error.flatten() }, { status: 422 });
  }

  const input = parsed.data;
  const supabaseAdmin = getSupabaseAdmin();

  const { data: authUser, error: authError } = await supabaseAdmin.auth.admin.createUser({
    email: input.email,
    password: input.password,
    email_confirm: true,
    user_metadata: {
      full_name: input.fullName,
    },
  });

  if (authError || !authUser.user) {
    return NextResponse.json({ error: authError?.message ?? "Student user could not be created." }, { status: 400 });
  }

  const { error: profileError } = await supabaseAdmin.from("profiles").insert({
    id: authUser.user.id,
    full_name: input.fullName,
    email: input.email,
    phone: input.phone || null,
    batch: input.batch,
    role: "student",
  });

  if (profileError) {
    await supabaseAdmin.auth.admin.deleteUser(authUser.user.id);
    return NextResponse.json({ error: profileError.message }, { status: 400 });
  }

  return NextResponse.json({
    success: true,
    student: {
      id: authUser.user.id,
      name: input.fullName,
      email: input.email,
      password: input.password,
      batch: input.batch,
    },
  });
}
