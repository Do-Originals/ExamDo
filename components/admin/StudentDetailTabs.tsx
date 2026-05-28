"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Download, Eye } from "lucide-react";
import { AnswerGrid, type AnswerReviewRow } from "@/components/admin/AnswerGrid";
import { ViolationTimeline, type ViolationTimelineRow } from "@/components/admin/ViolationTimeline";
import { Button } from "@/components/ui/Button";
import { downloadPDF, type ExamReportData } from "@/lib/pdf";
import { formatDateTimeIST, formatDuration } from "@/lib/time";

export type StudentSessionRow = {
  id: string;
  examTitle: string;
  date: string | null;
  score: number | null;
  total: number | null;
  grade: string | null;
  violations: number;
  timeRemainingSecs: number | null;
  durationMins: number;
};

export function StudentDetailTabs({
  sessions,
  answers,
  violations,
  reportBase,
}: {
  sessions: StudentSessionRow[];
  answers: AnswerReviewRow[];
  violations: ViolationTimelineRow[];
  reportBase: Omit<ExamReportData, "answers" | "violations">;
}) {
  const [tab, setTab] = useState<"overview" | "history" | "answers" | "violations">("overview");
  const bestScore = Math.max(0, ...sessions.map((session) => session.score ?? 0));
  const average = sessions.length
    ? Math.round(sessions.reduce((sum, session) => sum + (session.score ?? 0), 0) / sessions.length)
    : 0;
  const totalViolations = sessions.reduce((sum, session) => sum + session.violations, 0);
  const activeReport = useMemo<ExamReportData>(
    () => ({
      ...reportBase,
      answers,
      violations,
    }),
    [answers, reportBase, violations],
  );

  const tabs = [
    ["overview", "Overview"],
    ["history", "Exam History"],
    ["answers", "Answer Review"],
    ["violations", "Violations"],
  ] as const;

  return (
    <section className="grid gap-5">
      <div className="flex flex-wrap gap-2 rounded-2xl border border-white/10 bg-white/[0.03] p-1">
        {tabs.map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`h-10 rounded-xl px-4 text-sm font-semibold transition ${
              tab === key ? "bg-[image:var(--do-gradient)] text-white" : "text-[var(--text-secondary)] hover:bg-white/[0.04]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "overview" ? (
        <div className="grid gap-4 md:grid-cols-4">
          {[
            ["Total Exams Given", sessions.length.toString()],
            ["Best Score", bestScore.toString()],
            ["Average Score", average.toString()],
            ["Total Violations", totalViolations.toString()],
          ].map(([label, value]) => (
            <div key={label} className="glass-card p-5">
              <p className="text-sm text-[var(--text-secondary)]">{label}</p>
              <p className="mt-2 font-mono text-3xl font-bold">{value}</p>
            </div>
          ))}
        </div>
      ) : null}

      {tab === "history" ? (
        <div className="glass-card overflow-hidden p-5">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="text-[var(--text-muted)]">
                <tr>
                  <th className="py-3">Exam</th>
                  <th>Date</th>
                  <th>Score</th>
                  <th>Grade</th>
                  <th>Violations</th>
                  <th>Time</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {sessions.map((session) => {
                  const timeTaken = session.durationMins * 60 - (session.timeRemainingSecs ?? 0);
                  return (
                    <tr key={session.id} className="border-t border-white/10">
                      <td className="py-4">{session.examTitle}</td>
                      <td>{session.date ? formatDateTimeIST(session.date) : "-"}</td>
                      <td>{session.score ?? "-"}/{session.total ?? "-"}</td>
                      <td>{session.grade ?? "-"}</td>
                      <td>{session.violations}</td>
                      <td>{formatDuration(timeTaken)}</td>
                      <td>
                        <div className="flex gap-2">
                          <Link href={`/admin/sessions/${session.id}`} className="grid size-9 place-items-center rounded-xl border border-white/10 bg-white/[0.04]" aria-label="View session">
                            <Eye className="size-4" aria-hidden />
                          </Link>
                          <Button size="icon" variant="secondary" onClick={() => void downloadPDF(activeReport)} aria-label="Download PDF" icon={<Download className="size-4" />} />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {tab === "answers" ? <AnswerGrid answers={answers} /> : null}
      {tab === "violations" ? <ViolationTimeline violations={violations} /> : null}
    </section>
  );
}
