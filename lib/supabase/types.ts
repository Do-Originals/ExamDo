export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type ProfileRole = "student" | "admin";
export type ExamStatus = "in_progress" | "submitted" | "auto_submitted" | "terminated";
export type Option = "A" | "B" | "C" | "D";
export type Section = "A" | "B" | "C";
export type ViolationType =
  | "tab_switch"
  | "window_blur"
  | "fullscreen_exit"
  | "visibility_change"
  | "right_click"
  | "keyboard_shortcut"
  | "copy_attempt"
  | "devtools_open"
  | "idle_timeout";

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string;
          email: string;
          phone: string | null;
          batch: string | null;
          role: ProfileRole;
          created_at: string | null;
        };
        Insert: {
          id: string;
          full_name: string;
          email: string;
          phone?: string | null;
          batch?: string | null;
          role?: ProfileRole;
          created_at?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["profiles"]["Insert"]>;
        Relationships: [];
      };
      exams: {
        Row: {
          id: string;
          title: string;
          description: string | null;
          duration_mins: number;
          total_marks: number;
          passing_marks: number;
          is_active: boolean | null;
          shuffle_questions: boolean | null;
          max_violations: number | null;
          created_by: string | null;
          created_at: string | null;
          updated_at: string | null;
        };
        Insert: {
          id?: string;
          title: string;
          description?: string | null;
          duration_mins?: number;
          total_marks?: number;
          passing_marks?: number;
          is_active?: boolean | null;
          shuffle_questions?: boolean | null;
          max_violations?: number | null;
          created_by?: string | null;
          created_at?: string | null;
          updated_at?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["exams"]["Insert"]>;
        Relationships: [];
      };
      questions: {
        Row: {
          id: string;
          exam_id: string | null;
          section: Section;
          section_label: string | null;
          marks_per_q: number;
          question_text: string;
          option_a: string;
          option_b: string;
          option_c: string;
          option_d: string;
          correct_option: Option;
          explanation: string | null;
          scenario_text: string | null;
          order_index: number | null;
          created_at: string | null;
          updated_at: string | null;
        };
        Insert: {
          id?: string;
          exam_id?: string | null;
          section: Section;
          section_label?: string | null;
          marks_per_q?: number;
          question_text: string;
          option_a: string;
          option_b: string;
          option_c: string;
          option_d: string;
          correct_option: Option;
          explanation?: string | null;
          scenario_text?: string | null;
          order_index?: number | null;
          created_at?: string | null;
          updated_at?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["questions"]["Insert"]>;
        Relationships: [];
      };
      exam_sessions: {
        Row: {
          id: string;
          exam_id: string | null;
          student_id: string | null;
          status: ExamStatus | null;
          started_at: string | null;
          submitted_at: string | null;
          time_remaining_secs: number | null;
          score: number | null;
          total_marks: number | null;
          percentage: number | null;
          grade: string | null;
          violation_count: number | null;
          ip_address: string | null;
          user_agent: string | null;
          created_at: string | null;
        };
        Insert: {
          id?: string;
          exam_id?: string | null;
          student_id?: string | null;
          status?: ExamStatus | null;
          started_at?: string | null;
          submitted_at?: string | null;
          time_remaining_secs?: number | null;
          score?: number | null;
          total_marks?: number | null;
          percentage?: number | null;
          grade?: string | null;
          violation_count?: number | null;
          ip_address?: string | null;
          user_agent?: string | null;
          created_at?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["exam_sessions"]["Insert"]>;
        Relationships: [];
      };
      answers: {
        Row: {
          id: string;
          session_id: string | null;
          question_id: string | null;
          selected_option: Option | null;
          is_correct: boolean | null;
          marks_earned: number | null;
          time_spent_secs: number | null;
          created_at: string | null;
        };
        Insert: {
          id?: string;
          session_id?: string | null;
          question_id?: string | null;
          selected_option?: Option | null;
          is_correct?: boolean | null;
          marks_earned?: number | null;
          time_spent_secs?: number | null;
          created_at?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["answers"]["Insert"]>;
        Relationships: [];
      };
      violations: {
        Row: {
          id: string;
          session_id: string | null;
          violation_type: ViolationType;
          occurred_at: string | null;
          metadata: Json | null;
        };
        Insert: {
          id?: string;
          session_id?: string | null;
          violation_type: ViolationType;
          occurred_at?: string | null;
          metadata?: Json | null;
        };
        Update: Partial<Database["public"]["Tables"]["violations"]["Insert"]>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

export type Tables<T extends keyof Database["public"]["Tables"]> = Database["public"]["Tables"][T]["Row"];
export type Inserts<T extends keyof Database["public"]["Tables"]> = Database["public"]["Tables"][T]["Insert"];
export type Updates<T extends keyof Database["public"]["Tables"]> = Database["public"]["Tables"][T]["Update"];
