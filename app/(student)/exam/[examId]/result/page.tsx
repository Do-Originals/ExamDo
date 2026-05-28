import Link from "next/link";
import { CheckCircle2, ShieldAlert } from "lucide-react";
import { DoLogo } from "@/components/brand/DoLogo";
import { Badge } from "@/components/ui/Badge";
import { getCurrentUserProfile } from "@/lib/auth";
import { formatDateTimeIST } from "@/lib/time";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import type { Tables } from "@/lib/supabase/types";

export const dynamic = "force-dynamic";

export default async function ResultPage({
  params,
  searchParams,
}: {
  params: Promise<{ examId: string }>;
  searchParams: Promise<{ session?: string }>;
}) {
  const { examId } = await params;
  const { session: sessionId } = await searchParams;
  const current = await getCurrentUserProfile();
  const supabase = getSupabaseAdmin();

  const query = supabase
    .from("exam_sessions")
    .select("*, exams(title)")
    .eq("exam_id", examId)
    .eq("student_id", current?.user.id ?? "");

  const { data: sessionData } = sessionId
    ? await query.eq("id", sessionId).single()
    : await query.order("created_at", { ascending: false }).limit(1).single();
  const session = sessionData as Tables<"exam_sessions"> | null;

  if (!session) {
    return (
      <main className="grid min-h-screen place-items-center px-6">
        <section className="glass-card max-w-lg p-8 text-center">
          <h1 className="font-display text-3xl font-bold">Result unavailable</h1>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">Your exam result is not ready yet.</p>
          <Link className="mt-6 inline-flex text-sm font-semibold text-[var(--do-orange)]" href="/">
            Back to exams
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen px-6 py-6">
      <div className="mx-auto max-w-4xl">
        <DoLogo />
        <section className="glass-card mt-8 p-8 text-center">
          <Badge className="mx-auto mt-5" tone={session.status === "auto_submitted" ? "red" : "green"}>
            {session.status === "auto_submitted" ? "Auto-submitted" : "Submitted"}
          </Badge>
          <h1 className="mt-4 font-display text-4xl font-bold">Thank you</h1>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            Submitted {session.submitted_at ? formatDateTimeIST(session.submitted_at) : "recently"}
          </p>

          <div className="mt-8 mx-auto max-w-xl overflow-hidden rounded-2xl border border-white/10 bg-black">
            <video
              className="w-full"
              src="/submission-video.mp4"
              controls
              autoPlay
              muted
              playsInline
            />
          </div>

          <div className="mt-6 flex flex-wrap justify-center gap-3 text-sm text-[var(--text-secondary)]">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/[0.04] px-3 py-1.5">
              <ShieldAlert className="size-4" aria-hidden />
              {session.violation_count ?? 0} violations
            </span>
            <span className="inline-flex items-center gap-2 rounded-full bg-white/[0.04] px-3 py-1.5">
              <CheckCircle2 className="size-4" aria-hidden />
              Do Originals
            </span>
          </div>

          <Link
            href="/"
            className="mt-8 inline-flex h-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] px-4 text-sm font-semibold text-[var(--text-primary)]"
          >
            Back to active exams
          </Link>
        </section>
      </div>
    </main>
  );
}
