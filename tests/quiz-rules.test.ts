import { describe, expect, it } from "vitest";
import {
  getQuizAccessState,
  quizDeadline,
  QUIZ_STATE_LABEL,
} from "@/lib/quiz-rules";

const baseQuiz = { startAt: null, endAt: null, durationMinutes: 30 };

describe("getQuizAccessState", () => {
  it("terbuka bila tanpa jadwal", () => {
    expect(getQuizAccessState(baseQuiz)).toBe("TERBUKA");
  });

  it("belum dibuka sebelum startAt", () => {
    const now = new Date("2026-01-01T08:00:00Z");
    const quiz = { ...baseQuiz, startAt: new Date("2026-01-01T09:00:00Z") };
    expect(getQuizAccessState(quiz, now)).toBe("BELUM_DIBUKA");
  });

  it("terbuka setelah startAt", () => {
    const now = new Date("2026-01-01T10:00:00Z");
    const quiz = { ...baseQuiz, startAt: new Date("2026-01-01T09:00:00Z") };
    expect(getQuizAccessState(quiz, now)).toBe("TERBUKA");
  });

  it("ditutup setelah endAt", () => {
    const now = new Date("2026-01-01T11:00:00Z");
    const quiz = { ...baseQuiz, endAt: new Date("2026-01-01T10:00:00Z") };
    expect(getQuizAccessState(quiz, now)).toBe("DITUTUP");
  });

  it("prioritas BELUM_DIBUKA di atas DITUTUP bila jadwal tidak masuk akal", () => {
    const now = new Date("2026-01-01T00:00:00Z");
    const quiz = {
      ...baseQuiz,
      startAt: new Date("2026-01-01T09:00:00Z"),
      endAt: new Date("2026-01-01T10:00:00Z"),
    };
    expect(getQuizAccessState(quiz, now)).toBe("BELUM_DIBUKA");
  });

  it("memiliki label untuk setiap state", () => {
    expect(QUIZ_STATE_LABEL.TERBUKA).toBe("Terbuka");
    expect(QUIZ_STATE_LABEL.BELUM_DIBUKA).toBe("Belum dibuka");
    expect(QUIZ_STATE_LABEL.DITUTUP).toBe("Ditutup");
  });
});

describe("quizDeadline", () => {
  it("memakai durasi bila tidak ada endAt", () => {
    const started = new Date("2026-01-01T09:00:00Z");
    const deadline = quizDeadline({ ...baseQuiz, durationMinutes: 45 }, started);
    expect(deadline.toISOString()).toBe("2026-01-01T09:45:00.000Z");
  });

  it("memakai endAt bila lebih awal dari durasi", () => {
    const started = new Date("2026-01-01T09:00:00Z");
    const deadline = quizDeadline(
      {
        ...baseQuiz,
        durationMinutes: 120,
        endAt: new Date("2026-01-01T09:30:00Z"),
      },
      started,
    );
    expect(deadline.toISOString()).toBe("2026-01-01T09:30:00.000Z");
  });

  it("memakai durasi bila endAt lebih lambat", () => {
    const started = new Date("2026-01-01T09:00:00Z");
    const deadline = quizDeadline(
      {
        ...baseQuiz,
        durationMinutes: 30,
        endAt: new Date("2026-01-01T23:00:00Z"),
      },
      started,
    );
    expect(deadline.toISOString()).toBe("2026-01-01T09:30:00.000Z");
  });
});
