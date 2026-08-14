"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, KeyRound, Search, Trash2, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

export type StudentTableRow = {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  batch: string | null;
  examsTaken: number;
  bestScore: string;
  lastActive: string;
};

function isResetResponse(value: unknown): value is { password: string } {
  return typeof value === "object" && value !== null && "password" in value && typeof value.password === "string";
}

export function StudentTable({ students }: { students: StudentTableRow[] }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [batch, setBatch] = useState("all");

  const batches = useMemo(() => Array.from(new Set(students.map((student) => student.batch).filter(Boolean))) as string[], [students]);
  const filtered = students.filter((student) => {
    const haystack = `${student.fullName} ${student.email} ${student.batch ?? ""}`.toLowerCase();
    const matchesQuery = haystack.includes(query.toLowerCase());
    const matchesBatch = batch === "all" || student.batch === batch;
    return matchesQuery && matchesBatch;
  });

  const resetPassword = async (student: StudentTableRow) => {
    const response = await fetch("/api/admin/students/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ studentId: student.id, studentName: student.fullName }),
    });
    const data: unknown = await response.json();
    if (response.ok && isResetResponse(data)) {
      await navigator.clipboard.writeText(`ExamDO password reset\nName: ${student.fullName}\nEmail: ${student.email}\nPassword: ${data.password}`);
      window.alert(`New password copied: ${data.password}`);
    }
  };

  const deleteStudent = async (student: StudentTableRow) => {
    const confirmed = window.confirm(`This will delete all exam data for ${student.fullName}. This cannot be undone.`);
    if (!confirmed) return;
    const response = await fetch("/api/admin/students/delete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ studentId: student.id }),
    });
    if (response.ok) router.refresh();
  };

  const resetSession = async (student: StudentTableRow) => {
    const confirmed = window.confirm(`This will delete the exam session and allow ${student.fullName} to retake the exam. This cannot be undone.`);
    if (!confirmed) return;
    const response = await fetch("/api/admin/students/reset-session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ studentId: student.id }),
    });
    if (response.ok) router.refresh();
  };

  return (
    <section className="glass-card overflow-hidden p-6">
      <div className="flex flex-wrap items-end gap-3">
        <Input
          label="Search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Name, email, batch"
          className="min-w-72"
        />
        <label className="grid gap-2 text-sm text-[var(--text-secondary)]">
          Batch
          <select
            value={batch}
            onChange={(event) => setBatch(event.target.value)}
            className="h-12 rounded-xl border border-white/10 bg-[var(--surface-2)] px-4 text-[var(--text-primary)] outline-none"
          >
            <option value="all">All batches</option>
            {batches.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
        <Search className="mb-3 size-5 text-[var(--text-muted)]" aria-hidden />
      </div>

      <div className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead className="text-[var(--text-muted)]">
            <tr>
              <th className="py-3">Name</th>
              <th>Email</th>
              <th>Batch</th>
              <th>Phone</th>
              <th>Exams Taken</th>
              <th>Best Score</th>
              <th>Last Active</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((student) => (
              <tr key={student.id} className="border-t border-white/10">
                <td className="py-4 font-semibold">{student.fullName}</td>
                <td>{student.email}</td>
                <td>{student.batch ?? "-"}</td>
                <td>{student.phone ?? "-"}</td>
                <td>{student.examsTaken}</td>
                <td>{student.bestScore}</td>
                <td>{student.lastActive}</td>
                <td>
                  <div className="flex gap-2">
                    <Link
                      href={`/admin/students/${student.id}`}
                      className="grid size-9 place-items-center rounded-xl border border-white/10 bg-white/[0.04]"
                      aria-label={`View ${student.fullName}`}
                    >
                      <Eye className="size-4" aria-hidden />
                    </Link>
                    <Button size="icon" variant="secondary" onClick={() => void resetPassword(student)} aria-label="Reset password" icon={<KeyRound className="size-4" />} />
                    <Button size="icon" variant="secondary" onClick={() => void resetSession(student)} aria-label="Reset exam session" icon={<RotateCcw className="size-4" />} />
                    <Button size="icon" variant="danger" onClick={() => void deleteStudent(student)} aria-label="Delete student" icon={<Trash2 className="size-4" />} />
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
