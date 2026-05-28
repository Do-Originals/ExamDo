"use client";

import { Download } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { downloadPDF, type ExamReportData } from "@/lib/pdf";

export function ReportDownloadButton({ report }: { report: ExamReportData }) {
  return (
    <Button variant="secondary" onClick={() => void downloadPDF(report)} icon={<Download className="size-4" />}>
      Download PDF
    </Button>
  );
}
