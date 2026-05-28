"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Edit3, ListChecks, Power } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import type { Tables } from "@/lib/supabase/types";

export function ExamTable({ exams }: { exams: Tables<"exams">[] }) {
  const router = useRouter();

  const toggle = async (exam: Tables<"exams">) => {
    const response = await fetch(`/api/admin/exams/${exam.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !exam.is_active }),
    });
    if (response.ok) router.refresh();
  };

  return (
    <section className="glass-card overflow-hidden p-6">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="text-[var(--text-muted)]">
            <tr>
              <th className="py-3">Exam</th>
              <th>Status</th>
              <th>Duration</th>
              <th>Marks</th>
              <th>Violations</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {exams.map((exam) => (
              <tr key={exam.id} className="border-t border-white/10">
                <td className="py-4">
                  <p className="font-semibold">{exam.title}</p>
                  <p className="mt-1 max-w-md truncate text-xs text-[var(--text-muted)]">{exam.description ?? "No description"}</p>
                </td>
                <td>{exam.is_active ? <Badge tone="green">Live</Badge> : <Badge tone="gray">Draft</Badge>}</td>
                <td>{exam.duration_mins} mins</td>
                <td>{exam.total_marks}</td>
                <td>{exam.max_violations ?? 3}</td>
                <td>
                  <div className="flex gap-2">
                    <Button size="icon" variant={exam.is_active ? "warning" : "success"} onClick={() => void toggle(exam)} aria-label="Toggle live status" icon={<Power className="size-4" />} />
                    <Link href={`/admin/exams/${exam.id}`} className="grid size-10 place-items-center rounded-xl border border-white/10 bg-white/[0.04]" aria-label="Edit exam">
                      <Edit3 className="size-4" aria-hidden />
                    </Link>
                    <Link href={`/admin/exams/${exam.id}/questions`} className="grid size-10 place-items-center rounded-xl border border-white/10 bg-white/[0.04]" aria-label="View questions">
                      <ListChecks className="size-4" aria-hidden />
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
