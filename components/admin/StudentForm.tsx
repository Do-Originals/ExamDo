"use client";

import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { UserPlus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { batchOptions, createStudentSchema, type CreateStudentInput } from "@/lib/validations";
import { generatePassword } from "@/lib/credentials";
import { CredentialsCard, type CreatedCredential } from "@/components/admin/CredentialsCard";

type PasswordMode = "auto" | "manual";

function isCredentialResponse(value: unknown): value is { student: CreatedCredential } {
  return typeof value === "object" && value !== null && "student" in value;
}

export function StudentForm() {
  const [mode, setMode] = useState<PasswordMode>("auto");
  const [created, setCreated] = useState<CreatedCredential | null>(null);
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CreateStudentInput>({
    resolver: zodResolver(createStudentSchema),
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      batch: "May 2026",
      password: "DOStudent@1234",
    },
  });

  const fullName = watch("fullName");

  useEffect(() => {
    if (mode === "auto") {
      const firstName = fullName.trim().split(/\s+/)[0] || "Student";
      setValue("password", `DO${firstName.replace(/[^a-zA-Z0-9]/g, "") || "Student"}@1234`, { shouldValidate: true });
    }
  }, [fullName, mode, setValue]);

  const onSubmit = async (values: CreateStudentInput) => {
    setError(null);
    const password = mode === "auto" ? generatePassword(values.fullName) : values.password;
    const response = await fetch("/api/admin/students/create", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...values, password }),
    });
    const data: unknown = await response.json();

    if (!response.ok || !isCredentialResponse(data)) {
      setError("Student could not be created. Check Supabase settings and duplicate emails.");
      return;
    }

    setCreated(data.student);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_25rem]">
      <form className="glass-card grid gap-5 p-6" onSubmit={handleSubmit(onSubmit)}>
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--do-orange)]">Create student</p>
          <h1 className="mt-2 font-display text-3xl font-bold">Issue a private ExamDO login</h1>
        </div>

        <Input label="Full Name" {...register("fullName")} error={errors.fullName?.message} />
        <Input label="Email" type="email" {...register("email")} error={errors.email?.message} />
        <Input label="Phone" {...register("phone")} error={errors.phone?.message} />
        <Input label="Batch" list="batch-options" {...register("batch")} error={errors.batch?.message} />
        <datalist id="batch-options">
          {batchOptions.map((batch) => (
            <option key={batch} value={batch} />
          ))}
        </datalist>

        <fieldset className="grid gap-3">
          <legend className="text-sm font-medium text-[var(--text-secondary)]">Password</legend>
          <div className="grid grid-cols-2 gap-2 rounded-xl border border-white/10 bg-white/[0.03] p-1">
            {(["auto", "manual"] as const).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setMode(item)}
                className={`h-10 rounded-lg text-sm font-semibold transition ${
                  mode === item ? "bg-[image:var(--do-gradient)] text-white" : "text-[var(--text-secondary)]"
                }`}
              >
                {item === "auto" ? "Auto-generate" : "Set manually"}
              </button>
            ))}
          </div>
          {mode === "manual" ? (
            <Input label="Manual password" type="text" {...register("password")} error={errors.password?.message} />
          ) : (
            <p className="rounded-xl border border-white/10 bg-white/[0.03] p-3 font-mono text-sm text-[var(--do-orange)]">
              Format: DOFirstName@4821
            </p>
          )}
        </fieldset>

        {error ? <p className="rounded-xl border border-red-400/20 bg-red-500/10 p-3 text-sm text-red-100">{error}</p> : null}

        <Button type="submit" disabled={isSubmitting} icon={<UserPlus className="size-4" />}>
          {isSubmitting ? "Creating..." : "Create Student"}
        </Button>
      </form>

      {created ? (
        <CredentialsCard student={created} />
      ) : (
        <aside className="glass-card h-fit p-6">
          <h2 className="font-display text-xl font-bold">Credential handoff</h2>
          <p className="mt-3 text-sm leading-6 text-[var(--text-secondary)]">
            After creation, ExamDO shows a copy-ready credentials card for WhatsApp sharing. No email is sent.
          </p>
        </aside>
      )}
    </div>
  );
}
