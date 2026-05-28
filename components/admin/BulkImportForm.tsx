"use client";

import { useMemo, useState } from "react";
import Papa from "papaparse";
import { Download, FileUp, Upload } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { importStudentRowSchema } from "@/lib/validations";

type CsvRow = {
  full_name: string;
  email: string;
  phone?: string;
  batch: string;
};

type ImportResult = {
  success: Array<{ row: number; name: string; email: string; password: string; batch: string }>;
  failed: Array<{ row: number; reason: string }>;
};

function isImportResult(value: unknown): value is ImportResult {
  return typeof value === "object" && value !== null && "success" in value && "failed" in value;
}

const sampleCsv = [
  "full_name,email,phone,batch",
  "Rahul Sharma,rahul@gmail.com,9876543210,May 2026",
  "Priya Patil,priya@gmail.com,9123456789,May 2026",
  "Amit Kadam,amit@gmail.com,,June 2026",
].join("\n");

export function BulkImportForm() {
  const [csv, setCsv] = useState("");
  const [result, setResult] = useState<ImportResult | null>(null);
  const [loading, setLoading] = useState(false);

  const rows = useMemo(() => {
    if (!csv.trim()) return [];
    return Papa.parse<CsvRow>(csv, { header: true, skipEmptyLines: true }).data;
  }, [csv]);

  const validCount = rows.filter((row) => importStudentRowSchema.safeParse(row).success).length;

  const handleFile = async (file: File) => {
    setCsv(await file.text());
    setResult(null);
  };

  const downloadText = (filename: string, text: string) => {
    const blob = new Blob([text], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  };

  const importRows = async () => {
    setLoading(true);
    const response = await fetch("/api/admin/students/import", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ csv }),
    });
    const data: unknown = await response.json();
    setLoading(false);
    if (isImportResult(data)) setResult(data);
  };

  const downloadResults = () => {
    if (!result) return;
    const lines = ["row,name,email,password,batch,status,reason"];
    result.success.forEach((student) => {
      lines.push(`${student.row},${student.name},${student.email},${student.password},${student.batch},success,`);
    });
    result.failed.forEach((failure) => {
      lines.push(`${failure.row},,,,,failed,"${failure.reason.replaceAll('"', '""')}"`);
    });
    downloadText("examdo-import-results.csv", lines.join("\n"));
  };

  return (
    <div className="grid gap-6">
      <section className="glass-card p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--do-orange)]">Bulk import</p>
            <h1 className="mt-2 font-display text-3xl font-bold">Create student accounts from CSV</h1>
          </div>
          <Button variant="secondary" onClick={() => downloadText("examdo-sample-students.csv", sampleCsv)} icon={<Download className="size-4" />}>
            Sample CSV
          </Button>
        </div>

        <label
          className="mt-6 grid min-h-44 cursor-pointer place-items-center rounded-2xl border border-dashed border-white/15 bg-white/[0.03] p-6 text-center transition hover:border-orange-300/40"
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            const file = event.dataTransfer.files.item(0);
            if (file) void handleFile(file);
          }}
        >
          <FileUp className="size-10 text-[var(--do-orange)]" aria-hidden />
          <span className="mt-3 font-semibold">Drop CSV here or click to upload</span>
          <span className="mt-1 text-sm text-[var(--text-muted)]">full_name,email,phone,batch</span>
          <input
            className="sr-only"
            type="file"
            accept=".csv,text/csv"
            onChange={(event) => {
              const file = event.target.files?.item(0);
              if (file) void handleFile(file);
            }}
          />
        </label>
      </section>

      {rows.length > 0 ? (
        <section className="glass-card overflow-hidden p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold">Preview</h2>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">{validCount}/{rows.length} rows valid</p>
            </div>
            <Button onClick={importRows} disabled={loading || validCount === 0} icon={<Upload className="size-4" />}>
              {loading ? "Importing..." : "Import Students"}
            </Button>
          </div>
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="text-[var(--text-muted)]">
                <tr>
                  <th className="py-3">Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Batch</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, index) => {
                  const valid = importStudentRowSchema.safeParse(row).success;
                  return (
                    <tr key={`${row.email}-${index}`} className="border-t border-white/10">
                      <td className="py-3">{row.full_name}</td>
                      <td>{row.email}</td>
                      <td>{row.phone || "-"}</td>
                      <td>{row.batch}</td>
                      <td className={valid ? "text-[var(--success)]" : "text-[var(--danger)]"}>{valid ? "Ready" : "Invalid"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {result ? (
        <section className="glass-card p-6">
          <h2 className="font-display text-2xl font-bold">Import results</h2>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            {result.success.length} created, {result.failed.length} failed
          </p>
          <Button className="mt-5" variant="secondary" onClick={downloadResults} icon={<Download className="size-4" />}>
            Download results with passwords
          </Button>
        </section>
      ) : null}
    </div>
  );
}
