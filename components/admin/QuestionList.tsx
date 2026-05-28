"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Edit3, Search, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type { Tables } from "@/lib/supabase/types";

export function QuestionList({ examId, questions }: { examId: string; questions: Tables<"questions">[] }) {
  const router = useRouter();
  const [section, setSection] = useState<"All" | "A" | "B" | "C">("All");
  const [query, setQuery] = useState("");

  const filtered = questions.filter((question) => {
    const matchesSection = section === "All" || question.section === section;
    const matchesQuery = question.question_text.toLowerCase().includes(query.toLowerCase());
    return matchesSection && matchesQuery;
  });

  const deleteQuestion = async (question: Tables<"questions">) => {
    const confirmed = window.confirm("Delete this question?");
    if (!confirmed) return;
    const response = await fetch(`/api/admin/questions/${question.id}`, { method: "DELETE" });
    if (response.ok) router.refresh();
  };

  return (
    <section className="grid gap-5">
      <div className="glass-card flex flex-wrap items-end justify-between gap-4 p-5">
        <div className="flex flex-wrap gap-2">
          {(["All", "A", "B", "C"] as const).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setSection(item)}
              className={`h-10 rounded-xl px-4 text-sm font-semibold ${
                section === item ? "bg-[image:var(--do-gradient)] text-white" : "border border-white/10 bg-white/[0.03] text-[var(--text-secondary)]"
              }`}
            >
              {item === "All" ? "All" : `Section ${item}`}
            </button>
          ))}
        </div>
        <div className="flex items-end gap-3">
          <Input label="Search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Question text" />
          <Search className="mb-3 size-5 text-[var(--text-muted)]" aria-hidden />
        </div>
      </div>

      <div className="grid gap-4">
        {filtered.length === 0 ? (
          <div className="glass-card grid place-items-center p-10 text-center">
            <p className="font-display text-2xl font-bold">No questions found</p>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">Add the first question for this exam.</p>
          </div>
        ) : (
          filtered.map((question) => (
            <article key={question.id} className="glass-card p-5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone={question.section === "A" ? "orange" : question.section === "B" ? "pink" : "blue"}>Section {question.section}</Badge>
                <Badge tone="gray">{question.marks_per_q} mark{question.marks_per_q === 1 ? "" : "s"}</Badge>
              </div>
              <h2 className="mt-4 font-display text-xl font-bold">{question.question_text}</h2>
              <div className="mt-4 grid gap-2 text-sm text-[var(--text-secondary)] md:grid-cols-2">
                {[
                  ["A", question.option_a],
                  ["B", question.option_b],
                  ["C", question.option_c],
                  ["D", question.option_d],
                ].map(([key, text]) => (
                  <p key={key} className={key === question.correct_option ? "text-[var(--success)]" : ""}>
                    {key}. {text} {key === question.correct_option ? "✓" : ""}
                  </p>
                ))}
              </div>
              <div className="mt-5 flex gap-2">
                <Link href={`/admin/exams/${examId}/questions/${question.id}/edit`} className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 text-sm font-semibold">
                  <Edit3 className="size-4" aria-hidden />
                  Edit
                </Link>
                <Button variant="danger" size="sm" onClick={() => void deleteQuestion(question)} icon={<Trash2 className="size-4" />}>
                  Delete
                </Button>
              </div>
            </article>
          ))
        )}
      </div>
    </section>
  );
}
