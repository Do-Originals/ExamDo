import { NextResponse } from "next/server";
import type { User } from "@supabase/supabase-js";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import type { ProfileRole, Tables } from "@/lib/supabase/types";

export type AuthenticatedRoute = {
  user: User;
  profile: Tables<"profiles">;
};

export async function getCurrentUserProfile() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const adminSupabase = getSupabaseAdmin();
  const { data: profileData } = await adminSupabase.from("profiles").select("*").eq("id", user.id).single();
  const profile = profileData as Tables<"profiles"> | null;
  if (!profile) return null;

  return { user, profile };
}

export async function requireRouteRole(role: ProfileRole): Promise<AuthenticatedRoute | { response: NextResponse }> {
  const current = await getCurrentUserProfile();

  if (!current) {
    return { response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }

  if (current.profile.role !== role) {
    return { response: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
  }

  return current;
}

export function isRouteResponse(value: AuthenticatedRoute | { response: NextResponse }): value is { response: NextResponse } {
  return "response" in value;
}
