import type { Option, Section } from "@/lib/supabase/types";

export type ExamQuestionView = {
  id: string;
  section: Section;
  sectionLabel: string;
  marksPerQ: number;
  questionText: string;
  scenarioText: string | null;
  orderIndex: number;
  options: Array<{
    key: Option;
    text: string;
  }>;
};

export type ExamRuntime = {
  id: string;
  title: string;
  description: string | null;
  durationMins: number;
  totalMarks: number;
  maxViolations: number;
};

export type ExamSessionRuntime = {
  id: string;
  timeRemainingSecs: number | null;
  violationCount: number;
};
