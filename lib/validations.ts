import { z } from "zod";

export const batchOptions = [
  "May 2026",
  "June 2026",
  "July 2026",
  "August 2026",
  "Weekend Batch",
  "Weekday Batch",
] as const;

export const optionSchema = z.enum(["A", "B", "C", "D"]);
export const roleSchema = z.enum(["student", "admin"]);
export const sectionSchema = z.enum(["A", "B", "C"]);

export const createStudentSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required"),
  email: z.string().trim().email("Enter a valid email").toLowerCase(),
  phone: z.string().trim().optional(),
  batch: z.string().trim().min(1, "Batch is required"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export const importStudentRowSchema = z.object({
  full_name: z.string().trim().min(2, "Full name is required"),
  email: z.string().trim().email("Enter a valid email").toLowerCase(),
  phone: z.string().trim().optional(),
  batch: z.string().trim().min(1, "Batch is required"),
});

export const resetPasswordSchema = z.object({
  studentId: z.string().uuid(),
  studentName: z.string().trim().min(1),
});

export const deleteStudentSchema = z.object({
  studentId: z.string().uuid(),
});

export const examSchema = z.object({
  title: z.string().trim().min(3),
  description: z.string().trim().optional(),
  durationMins: z.coerce.number().int().min(10).max(300),
  totalMarks: z.coerce.number().int().min(1).max(500),
  passingMarks: z.coerce.number().int().min(1).max(500),
  isActive: z.boolean().default(false),
  shuffleQuestions: z.boolean().default(true),
  maxViolations: z.coerce.number().int().min(1).max(10),
});

export const questionSchema = z.object({
  examId: z.string().uuid(),
  section: sectionSchema,
  sectionLabel: z.string().trim().optional(),
  marksPerQ: z.coerce.number().int().min(1).max(20),
  questionText: z.string().trim().min(5),
  optionA: z.string().trim().min(1),
  optionB: z.string().trim().min(1),
  optionC: z.string().trim().min(1),
  optionD: z.string().trim().min(1),
  correctOption: optionSchema,
  explanation: z.string().trim().optional(),
  scenarioText: z.string().trim().optional(),
  orderIndex: z.coerce.number().int().min(0),
});

export const submitExamSchema = z.object({
  sessionId: z.string().uuid(),
  reason: z.string().trim().optional(),
  answers: z.record(z.string().uuid(), optionSchema.nullable()),
  timeRemainingSecs: z.number().int().min(0).optional(),
});

export const autosaveSchema = z.object({
  sessionId: z.string().uuid(),
  answers: z.record(z.string().uuid(), optionSchema.nullable()),
  timeRemainingSecs: z.number().int().min(0),
});

export const violationSchema = z.object({
  sessionId: z.string().uuid(),
  type: z.enum([
    "tab_switch",
    "window_blur",
    "fullscreen_exit",
    "visibility_change",
    "right_click",
    "keyboard_shortcut",
    "copy_attempt",
    "devtools_open",
    "idle_timeout",
  ]),
  metadata: z.record(z.unknown()).optional(),
  occurred_at: z.string().datetime().optional(),
});

export type CreateStudentInput = z.infer<typeof createStudentSchema>;
export type ImportStudentRow = z.infer<typeof importStudentRowSchema>;
export type ExamInput = z.infer<typeof examSchema>;
export type QuestionInput = z.infer<typeof questionSchema>;
export type SubmitExamInput = z.infer<typeof submitExamSchema>;
export type ViolationInput = z.infer<typeof violationSchema>;
