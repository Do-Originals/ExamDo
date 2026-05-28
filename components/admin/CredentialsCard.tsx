"use client";

import { useState } from "react";
import { CheckCircle2, Copy, Share2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { formatCredentials } from "@/lib/credentials";

export type CreatedCredential = {
  id?: string;
  name: string;
  email: string;
  password: string;
  batch: string;
};

export function CredentialsCard({ student }: { student: CreatedCredential }) {
  const [copied, setCopied] = useState(false);
  const text = formatCredentials({
    name: student.name,
    email: student.email,
    password: student.password,
  });

  const copy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const share = async () => {
    if (!navigator.share) {
      await copy();
      return;
    }

    await navigator.share({
      title: "ExamDO Login Credentials",
      text,
    });
  };

  return (
    <section className="glass-card gradient-border p-6">
      <div className="flex items-center gap-3 text-[var(--success)]">
        <CheckCircle2 className="size-6" aria-hidden />
        <h2 className="font-display text-2xl font-bold text-white">Student Created Successfully!</h2>
      </div>
      <dl className="mt-6 grid gap-3 text-sm">
        <div className="grid grid-cols-[6rem_1fr] gap-3">
          <dt className="text-[var(--text-muted)]">Name:</dt>
          <dd className="font-semibold">{student.name}</dd>
        </div>
        <div className="grid grid-cols-[6rem_1fr] gap-3">
          <dt className="text-[var(--text-muted)]">Email:</dt>
          <dd>{student.email}</dd>
        </div>
        <div className="grid grid-cols-[6rem_1fr] gap-3">
          <dt className="text-[var(--text-muted)]">Password:</dt>
          <dd className="font-mono font-bold text-[var(--do-orange)]">{student.password}</dd>
        </div>
        <div className="grid grid-cols-[6rem_1fr] gap-3">
          <dt className="text-[var(--text-muted)]">Batch:</dt>
          <dd>{student.batch}</dd>
        </div>
      </dl>
      <div className="mt-6 flex flex-wrap gap-3">
        <Button variant="secondary" onClick={copy} icon={<Copy className="size-4" />}>
          {copied ? "Copied" : "Copy Credentials"}
        </Button>
        <Button variant="primary" onClick={share} icon={<Share2 className="size-4" />}>
          Share
        </Button>
      </div>
      <p className="mt-5 rounded-xl border border-amber-300/20 bg-amber-500/10 p-3 text-xs text-amber-100">
        Save these now. The password is shown once.
      </p>
    </section>
  );
}
