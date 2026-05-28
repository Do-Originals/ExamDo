import { ShieldAlert } from "lucide-react";
import { formatDateTimeIST } from "@/lib/time";
import type { ViolationType } from "@/lib/supabase/types";

export type ViolationTimelineRow = {
  id: string;
  violationType: ViolationType;
  occurredAt: string | null;
};

export function ViolationTimeline({ violations }: { violations: ViolationTimelineRow[] }) {
  if (violations.length === 0) {
    return (
      <section className="glass-card grid place-items-center p-8 text-center">
        <ShieldAlert className="size-10 text-[var(--text-muted)]" aria-hidden />
        <h2 className="mt-4 font-display text-2xl font-bold">No violations</h2>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">This session stayed within proctoring rules.</p>
      </section>
    );
  }

  return (
    <section className="glass-card p-5">
      <h2 className="font-display text-xl font-bold">Violation timeline</h2>
      <ol className="mt-5 grid gap-4">
        {violations.map((violation) => (
          <li key={violation.id} className="flex gap-4 rounded-2xl border border-red-400/15 bg-red-500/10 p-4">
            <ShieldAlert className="mt-0.5 size-5 shrink-0 text-red-200" aria-hidden />
            <div>
              <p className="font-semibold text-red-50">{violation.violationType.replaceAll("_", " ")}</p>
              <p className="mt-1 text-sm text-red-100/70">
                {violation.occurredAt ? formatDateTimeIST(violation.occurredAt) : "Time unavailable"}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
