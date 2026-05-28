"use client";

import { pdf } from "@react-pdf/renderer";
import { ExamReport } from "@/components/pdf/ExamReport";
import type { AnswerReviewRow } from "@/components/admin/AnswerGrid";
import type { ViolationTimelineRow } from "@/components/admin/ViolationTimeline";

export type ExamReportData = {
  studentName: string;
  batch: string;
  examTitle: string;
  date: string;
  timeTaken: string;
  score: number;
  total: number;
  percentage: number;
  grade: string;
  answers: AnswerReviewRow[];
  violations: ViolationTimelineRow[];
};

export async function downloadPDF(sessionData: ExamReportData) {
  const blob = await pdf(<ExamReport session={sessionData} />).toBlob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `ExamDO_${sessionData.studentName}_${sessionData.date}.pdf`;
  link.click();
  URL.revokeObjectURL(url);
}
