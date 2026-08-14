"use client";

import { useRouter } from "next/navigation";
import { KeyRound, Trash2, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/Button";

function isResetResponse(value: unknown): value is { password: string } {
  return typeof value === "object" && value !== null && "password" in value && typeof value.password === "string";
}

export function StudentAccountActions({
  studentId,
  studentName,
  email,
}: {
  studentId: string;
  studentName: string;
  email: string;
}) {
  const router = useRouter();

  const resetPassword = async () => {
    const response = await fetch("/api/admin/students/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ studentId, studentName }),
    });
    const data: unknown = await response.json();
    if (response.ok && isResetResponse(data)) {
      await navigator.clipboard.writeText(`ExamDO password reset\nName: ${studentName}\nEmail: ${email}\nPassword: ${data.password}`);
      window.alert(`New password copied: ${data.password}`);
    }
  };

  const deleteStudent = async () => {
    const confirmed = window.confirm(`This will delete all exam data for ${studentName}. This cannot be undone.`);
    if (!confirmed) return;
    const response = await fetch("/api/admin/students/delete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ studentId }),
    });
    if (response.ok) router.replace("/admin/students");
  };

  const resetSession = async () => {
    const confirmed = window.confirm(`This will delete the exam session and allow ${studentName} to retake the exam. This cannot be undone.`);
    if (!confirmed) return;
    const response = await fetch("/api/admin/students/reset-session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ studentId }),
    });
    if (response.ok) router.refresh();
  };

  return (
    <div className="flex flex-wrap gap-3">
      <Button variant="secondary" onClick={() => void resetPassword()} icon={<KeyRound className="size-4" />}>
        Reset Password
      </Button>
      <Button variant="secondary" onClick={() => void resetSession()} icon={<RotateCcw className="size-4" />}>
        Reset Exam
      </Button>
      <Button variant="danger" onClick={() => void deleteStudent()} icon={<Trash2 className="size-4" />}>
        Delete Student
      </Button>
    </div>
  );
}
