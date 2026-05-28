"use client";

import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { questionSchema, type QuestionInput } from "@/lib/validations";

export function QuestionForm({
  examId,
  qId,
  initial,
}: {
  examId: string;
  qId?: string;
  initial?: Partial<QuestionInput>;
}) {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<QuestionInput>({
    resolver: zodResolver(questionSchema),
    defaultValues: {
      examId,
      section: initial?.section ?? "A",
      sectionLabel: initial?.sectionLabel ?? "",
      marksPerQ: initial?.marksPerQ ?? 1,
      questionText: initial?.questionText ?? "",
      optionA: initial?.optionA ?? "",
      optionB: initial?.optionB ?? "",
      optionC: initial?.optionC ?? "",
      optionD: initial?.optionD ?? "",
      correctOption: initial?.correctOption ?? "A",
      explanation: initial?.explanation ?? "",
      scenarioText: initial?.scenarioText ?? "",
      orderIndex: initial?.orderIndex ?? 0,
    },
  });

  const section = watch("section");

  useEffect(() => {
    const marks = section === "A" ? 1 : 2;
    setValue("marksPerQ", marks, { shouldValidate: true });
  }, [section, setValue]);

  const onSubmit = async (values: QuestionInput) => {
    const response = await fetch(qId ? `/api/admin/questions/${qId}` : "/api/admin/questions", {
      method: qId ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });

    if (response.ok) {
      router.push(`/admin/exams/${examId}/questions`);
      router.refresh();
    }
  };

  return (
    <form className="glass-card grid gap-5 p-6" onSubmit={handleSubmit(onSubmit)}>
      <input type="hidden" {...register("examId")} />
      <fieldset className="grid gap-3">
        <legend className="text-sm font-medium text-[var(--text-secondary)]">Section</legend>
        <div className="grid grid-cols-3 gap-2">
          {(["A", "B", "C"] as const).map((item) => (
            <label
              key={item}
              className={`grid h-11 place-items-center rounded-xl border text-sm font-semibold ${
                section === item ? "border-orange-300/50 bg-orange-500/10 text-white" : "border-white/10 bg-white/[0.03] text-[var(--text-secondary)]"
              }`}
            >
              <input className="sr-only" type="radio" value={item} {...register("section")} />
              {item}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-4 md:grid-cols-2">
        <Input label="Section label" {...register("sectionLabel")} />
        <Input label="Marks" type="number" {...register("marksPerQ")} error={errors.marksPerQ?.message} />
      </div>
      <label className="grid gap-2 text-sm text-[var(--text-secondary)]">
        Question
        <textarea {...register("questionText")} className="min-h-32 rounded-xl border border-white/10 bg-[var(--surface-2)] p-4 text-[var(--text-primary)] outline-none focus:border-[var(--do-orange)]" />
        {errors.questionText ? <span className="text-xs text-[var(--danger)]">{errors.questionText.message}</span> : null}
      </label>
      {section === "C" ? (
        <label className="grid gap-2 text-sm text-[var(--text-secondary)]">
          Scenario
          <textarea {...register("scenarioText")} className="min-h-28 rounded-xl border border-white/10 bg-[var(--surface-2)] p-4 text-[var(--text-primary)] outline-none focus:border-[var(--do-orange)]" />
        </label>
      ) : null}
      <div className="grid gap-4 md:grid-cols-2">
        <Input label="Option A" {...register("optionA")} error={errors.optionA?.message} />
        <Input label="Option B" {...register("optionB")} error={errors.optionB?.message} />
        <Input label="Option C" {...register("optionC")} error={errors.optionC?.message} />
        <Input label="Option D" {...register("optionD")} error={errors.optionD?.message} />
      </div>
      <fieldset className="grid gap-3">
        <legend className="text-sm font-medium text-[var(--text-secondary)]">Correct answer</legend>
        <div className="grid grid-cols-4 gap-2">
          {(["A", "B", "C", "D"] as const).map((option) => (
            <label key={option} className="grid h-11 place-items-center rounded-xl border border-white/10 bg-white/[0.03] text-sm font-semibold has-[:checked]:border-emerald-300/50 has-[:checked]:bg-emerald-500/10">
              <input className="sr-only" type="radio" value={option} {...register("correctOption")} />
              {option}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="grid gap-2 text-sm text-[var(--text-secondary)]">
        Explanation
        <textarea {...register("explanation")} className="min-h-24 rounded-xl border border-white/10 bg-[var(--surface-2)] p-4 text-[var(--text-primary)] outline-none focus:border-[var(--do-orange)]" />
      </label>
      <Input label="Order index" type="number" {...register("orderIndex")} error={errors.orderIndex?.message} />
      <Button type="submit" disabled={isSubmitting} icon={<Save className="size-4" />}>
        {isSubmitting ? "Saving..." : "Save Question"}
      </Button>
    </form>
  );
}
