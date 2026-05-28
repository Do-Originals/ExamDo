import { cn } from "@/lib/utils";

type BadgeTone = "red" | "orange" | "pink" | "green" | "blue" | "gray" | "amber";

const toneClasses: Record<BadgeTone, string> = {
  red: "border-red-400/20 bg-red-500/10 text-red-200",
  orange: "border-orange-400/20 bg-orange-500/10 text-orange-200",
  pink: "border-pink-400/20 bg-pink-500/10 text-pink-200",
  green: "border-emerald-400/20 bg-emerald-500/10 text-emerald-200",
  blue: "border-blue-400/20 bg-blue-500/10 text-blue-200",
  gray: "border-white/10 bg-white/[0.04] text-[var(--text-secondary)]",
  amber: "border-amber-400/20 bg-amber-500/10 text-amber-200",
};

export function Badge({
  children,
  tone = "gray",
  className,
}: {
  children: React.ReactNode;
  tone?: BadgeTone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold leading-none",
        toneClasses[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
