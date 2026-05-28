import { Badge } from "@/components/ui/Badge";
import type { Option } from "@/lib/supabase/types";

export type AnswerReviewRow = {
  questionNumber: number;
  questionText: string;
  selectedOption: Option | null;
  correctOption: Option;
  isCorrect: boolean | null;
  explanation: string | null;
};

export function AnswerGrid({ answers }: { answers: AnswerReviewRow[] }) {
  return (
    <section className="grid gap-5">
      <div className="glass-card p-5">
        <h2 className="font-display text-xl font-bold">Question grid</h2>
        <div className="mt-4 grid grid-cols-5 gap-2 sm:grid-cols-10">
          {answers.map((answer) => {
            const skipped = !answer.selectedOption;
            const tone = skipped ? "gray" : answer.isCorrect ? "green" : "red";
            const mark = skipped ? "-" : answer.isCorrect ? "✓" : "✕";
            return (
              <div key={answer.questionNumber} className="rounded-xl border border-white/10 bg-white/[0.04] p-2 text-center">
                <p className="font-mono text-xs text-[var(--text-muted)]">Q{answer.questionNumber}</p>
                <Badge tone={tone} className="mt-2">
                  {mark}
                </Badge>
              </div>
            );
          })}
        </div>
      </div>

      <div className="glass-card overflow-hidden p-5">
        <h2 className="font-display text-xl font-bold">Full answer review</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="text-[var(--text-muted)]">
              <tr>
                <th className="py-3">#</th>
                <th>Question Preview</th>
                <th>Student Answer</th>
                <th>Correct</th>
                <th>Result</th>
              </tr>
            </thead>
            <tbody>
              {answers.map((answer) => (
                <tr key={answer.questionNumber} className="border-t border-white/10 align-top">
                  <td className="py-4 font-mono">{answer.questionNumber}</td>
                  <td>
                    <p className="max-w-md truncate">{answer.questionText}</p>
                    {!answer.isCorrect && answer.explanation ? (
                      <p className="mt-2 text-xs text-[var(--text-muted)]">{answer.explanation}</p>
                    ) : null}
                  </td>
                  <td>{answer.selectedOption ?? "-"}</td>
                  <td>{answer.correctOption}</td>
                  <td className={!answer.selectedOption ? "text-[var(--text-muted)]" : answer.isCorrect ? "text-[var(--success)]" : "text-[var(--danger)]"}>
                    {!answer.selectedOption ? "Skipped" : answer.isCorrect ? "Correct" : "Wrong"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
