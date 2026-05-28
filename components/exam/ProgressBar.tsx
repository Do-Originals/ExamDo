export function ProgressBar({
  answered,
  total,
}: {
  answered: number;
  total: number;
}) {
  const percent = total > 0 ? Math.round((answered / total) * 100) : 0;

  return (
    <div className="grid gap-2" aria-label={`${answered} of ${total} answered`}>
      <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
        <span>Progress</span>
        <span>
          {answered}/{total} answered
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-white/[0.06]">
        <div
          className="h-full rounded-full bg-[image:var(--do-gradient)] transition-all duration-500"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
