"use client";

import { create } from "zustand";
import type { Option } from "@/lib/supabase/types";

type ViolationRecord = {
  type: string;
  at: Date;
};

interface ExamStore {
  sessionId: string | null;
  answers: Record<string, Option | null>;
  violations: ViolationRecord[];
  violationCount: number;
  timeRemaining: number;
  isSubmitting: boolean;
  showViolationWarning: boolean;
  lastViolationType: string | null;
  currentQuestion: number;
  markedForReview: Set<string>;
  initialize: (input: { sessionId: string; answers?: Record<string, Option | null>; timeRemaining: number }) => void;
  setAnswer: (questionId: string, option: Option) => void;
  clearAnswer: (questionId: string) => void;
  addViolation: (type: string) => number;
  decrementTimer: () => void;
  markForReview: (questionId: string) => void;
  setCurrentQuestion: (index: number) => void;
  autoSubmit: (sessionId: string, reason: string) => Promise<void>;
  submitExam: (sessionId: string) => Promise<void>;
  dismissViolationWarning: () => void;
  reset: () => void;
}

const initialState = {
  sessionId: null,
  answers: {},
  violations: [],
  violationCount: 0,
  timeRemaining: 0,
  isSubmitting: false,
  showViolationWarning: false,
  lastViolationType: null,
  currentQuestion: 0,
  markedForReview: new Set<string>(),
};

export const useExamStore = create<ExamStore>((set, get) => ({
  ...initialState,
  initialize: ({ sessionId, answers = {}, timeRemaining }) =>
    set({
      sessionId,
      answers,
      timeRemaining,
      currentQuestion: 0,
      markedForReview: new Set<string>(),
    }),
  setAnswer: (questionId, option) =>
    set((state) => ({
      answers: { ...state.answers, [questionId]: option },
    })),
  clearAnswer: (questionId) =>
    set((state) => ({
      answers: { ...state.answers, [questionId]: null },
    })),
  addViolation: (type) => {
    const nextCount = get().violationCount + 1;
    set((state) => ({
      violations: [...state.violations, { type, at: new Date() }],
      violationCount: nextCount,
      showViolationWarning: true,
      lastViolationType: type,
    }));
    return nextCount;
  },
  decrementTimer: () =>
    set((state) => ({
      timeRemaining: Math.max(0, state.timeRemaining - 1),
    })),
  markForReview: (questionId) =>
    set((state) => {
      const next = new Set(state.markedForReview);
      if (next.has(questionId)) {
        next.delete(questionId);
      } else {
        next.add(questionId);
      }
      return { markedForReview: next };
    }),
  setCurrentQuestion: (index) => set({ currentQuestion: index }),
  autoSubmit: async (sessionId, reason) => {
    const state = get();
    set({ isSubmitting: true });
    await fetch("/api/exam/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sessionId,
        reason,
        answers: state.answers,
        timeRemainingSecs: state.timeRemaining,
      }),
      keepalive: true,
    }).finally(() => set({ isSubmitting: false }));
  },
  submitExam: async (sessionId) => {
    const state = get();
    set({ isSubmitting: true });
    const response = await fetch("/api/exam/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sessionId,
        answers: state.answers,
        timeRemainingSecs: state.timeRemaining,
      }),
    });
    set({ isSubmitting: false });
    if (!response.ok) {
      throw new Error("Exam could not be submitted.");
    }
  },
  dismissViolationWarning: () => set({ showViolationWarning: false }),
  reset: () => set({ ...initialState, markedForReview: new Set<string>() }),
}));
