"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { examSchema, type ExamInput } from "@/lib/validations";

export function ExamForm({ initial, examId }: { initial?: Partial<ExamInput>; examId?: string }) {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ExamInput>({
    resolver: zodResolver(examSchema),
    defaultValues: {
      title: initial?.title ?? "",
      description: initial?.description ?? "",
      durationMins: initial?.durationMins ?? 90,
      totalMarks: initial?.totalMarks ?? 70,
      passingMarks: initial?.passingMarks ?? 30,
      isActive: initial?.isActive ?? false,
      shuffleQuestions: initial?.shuffleQuestions ?? true,
      maxViolations: initial?.maxViolations ?? 3,
    },
  });

  const onSubmit = async (values: ExamInput) => {
    const response = await fetch(examId ? `/api/admin/exams/${examId}` : "/api/admin/exams", {
      method: examId ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });

    if (response.ok) {
      router.push("/admin/exams");
      router.refresh();
    }
  };

  return (
    <form className="glass-card grid gap-5 p-6" onSubmit={handleSubmit(onSubmit)}>
      <Input label="Title" {...register("title")} error={errors.title?.message} />
      <label className="grid gap-2 text-sm text-[var(--text-secondary)]">
        Description
        <textarea
          {...register("description")}
          className="min-h-28 rounded-xl border border-white/10 bg-[var(--surface-2)] p-4 text-[var(--text-primary)] outline-none focus:border-[var(--do-orange)]"
        />
      </label>
      <div className="grid gap-4 md:grid-cols-3">
        <Input label="Duration mins" type="number" {...register("durationMins")} error={errors.durationMins?.message} />
        <Input label="Total marks" type="number" {...register("totalMarks")} error={errors.totalMarks?.message} />
        <Input label="Passing marks" type="number" {...register("passingMarks")} error={errors.passingMarks?.message} />
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <Input label="Max violations" type="number" {...register("maxViolations")} error={errors.maxViolations?.message} />
        <label className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-4 text-sm">
          <input type="checkbox" {...register("shuffleQuestions")} />
          Shuffle questions
        </label>
        <label className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-4 text-sm">
          <input type="checkbox" {...register("isActive")} />
          Make exam live
        </label>
      </div>
      <Button type="submit" disabled={isSubmitting} icon={<Save className="size-4" />}>
        {isSubmitting ? "Saving..." : "Save Exam"}
      </Button>
    </form>
  );
}
