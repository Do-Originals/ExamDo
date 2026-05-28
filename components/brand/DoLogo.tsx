import Link from "next/link";
import { cn } from "@/lib/utils";

export function DoLogo({
  href = "/",
  className,
}: {
  href?: string;
  className?: string;
}) {
  return (
    <Link href={href} className={cn("group inline-flex items-center gap-3", className)} aria-label="ExamDO home">
      <span className="grid size-11 place-items-center rounded-2xl bg-[image:var(--do-gradient)] font-display text-lg font-extrabold text-white shadow-lg shadow-red-950/30">
        DO
      </span>
      <span className="leading-tight">
        <span className="block font-display text-xl font-extrabold tracking-normal text-[var(--text-primary)]">
          Exam<span className="gradient-text">DO</span>
        </span>
        <span className="block text-xs font-medium text-[var(--text-muted)]">Do Originals, Dombivli</span>
      </span>
    </Link>
  );
}
