export type Grade = "A+" | "A" | "B" | "C" | "D";

export function getGrade(score: number): { grade: Grade; label: string } {
  if (score >= 57) return { grade: "A+", label: "Excellent" };
  if (score >= 50) return { grade: "A", label: "Very Good" };
  if (score >= 40) return { grade: "B", label: "Good" };
  if (score >= 30) return { grade: "C", label: "Average" };
  return { grade: "D", label: "Needs Improvement" };
}

export function calculatePercentage(score: number, total: number) {
  if (total <= 0) return 0;
  return Number(((score / total) * 100).toFixed(2));
}
