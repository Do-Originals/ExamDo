import Link from "next/link";
import { ShieldAlert } from "lucide-react";

export default function ForbiddenPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <section className="glass-card max-w-lg p-8 text-center">
        <ShieldAlert className="mx-auto size-10 text-[var(--danger)]" aria-hidden />
        <h1 className="mt-4 font-display text-3xl font-bold">Access restricted</h1>
        <p className="mt-3 text-sm text-[var(--text-secondary)]">
          This area is only available to the correct ExamDO role.
        </p>
        <Link
          href="/login"
          className="mt-6 inline-flex h-11 items-center justify-center rounded-xl bg-[image:var(--do-gradient)] px-4 text-sm font-semibold text-white shadow-lg shadow-red-950/30"
        >
          Return to login
        </Link>
      </section>
    </main>
  );
}
