import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import type { SetAllCookies } from "@supabase/ssr";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

const fallbackUrl = "https://placeholder.supabase.co";
const fallbackAnonKey = "placeholder-anon-key";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isAdminPath = pathname.startsWith("/admin");
  const isStudentPath = pathname === "/" || pathname.startsWith("/exam");
  const isLoginPath = pathname === "/login";

  if (!isAdminPath && !isStudentPath && !isLoginPath) {
    return NextResponse.next();
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL ?? fallbackUrl,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? fallbackAnonKey,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet: Parameters<SetAllCookies>[0]) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    },
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  // If on login page and NOT logged in, allow through (no redirect)
  if (isLoginPath) {
    if (!user) return response;
    // Logged-in user on login page → check profile before redirecting
    const adminSupabase = getSupabaseAdmin();
    const { data: profile } = await adminSupabase.from("profiles").select("role").eq("id", user.id).single();
    // If no profile exists, stay on login (don't redirect to avoid loop)
    if (!profile) return response;
    const url = request.nextUrl.clone();
    url.pathname = profile.role === "admin" ? "/admin/dashboard" : "/";
    return NextResponse.redirect(url);
  }

  // Not logged in → redirect to login
  if (!user) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Logged in but no profile → redirect to login
  const adminSupabase = getSupabaseAdmin();
  const { data: profile } = await adminSupabase.from("profiles").select("role").eq("id", user.id).single();
  if (!profile) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    return NextResponse.redirect(loginUrl);
  }

  // Admin trying to access student paths → redirect to admin dashboard
  if (isAdminPath && profile.role !== "admin") {
    return NextResponse.redirect(new URL("/", request.url));
  }

  // Student trying to access admin paths → redirect to student home
  if (isStudentPath && profile.role !== "student") {
    return NextResponse.redirect(new URL("/admin/dashboard", request.url));
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|403|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
