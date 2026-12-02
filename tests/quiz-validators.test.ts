import { describe, expect, it } from "vitest";
import { questionSchema, quizDetailSchema, quizSchema } from "@/lib/validators/quiz";

describe("quizSchema", () => {
  const valid = {
    classId: "class-1",
    title: "Kuis Aljabar",
    durationMinutes: 30,
    startAt: "",
    endAt: "",
  };

  it("menerima input valid", () => {
    expect(quizSchema.safeParse(valid).success).toBe(true);
  });

  it("menolak durasi 0 atau negatif", () => {
    expect(
      quizSchema.safeParse({ ...valid, durationMinutes: 0 }).success,
    ).toBe(false);
  });

  it("menolak durasi di atas 600 menit", () => {
    expect(
      quizSchema.safeParse({ ...valid, durationMinutes: 601 }).success,
    ).toBe(false);
  });

  it("menolak judul terlalu pendek", () => {
    expect(quizSchema.safeParse({ ...valid, title: "a" }).success).toBe(false);
  });

  it("menolak tanggal tidak valid", () => {
    expect(
      quizSchema.safeParse({ ...valid, startAt: "bukan-tanggal" }).success,
    ).toBe(false);
  });

  it("menerima tanggal valid", () => {
    expect(
      quizSchema.safeParse({ ...valid, startAt: "2026-01-01T09:00" }).success,
    ).toBe(true);
  });
});

const question = (correctCount: number, options = 2) => ({
  text: "Berapa 2 + 2?",
  points: 10,
  options: Array.from({ length: options }, (_, index) => ({
    text: `Pilihan ${index + 1}`,
    isCorrect: index < correctCount,
  })),
});

describe("questionSchema", () => {
  it("menerima soal dengan tepat satu jawaban benar", () => {
    expect(questionSchema.safeParse(question(1)).success).toBe(true);
  });

  it("menolak soal tanpa jawaban benar", () => {
    expect(questionSchema.safeParse(question(0)).success).toBe(false);
  });

  it("menolak soal dengan dua jawaban benar", () => {
    expect(questionSchema.safeParse(question(2)).success).toBe(false);
  });

  it("menolak kurang dari 2 pilihan", () => {
    expect(questionSchema.safeParse(question(1, 1)).success).toBe(false);
  });

  it("menolak lebih dari 6 pilihan", () => {
    expect(questionSchema.safeParse(question(1, 7)).success).toBe(false);
  });

  it("menolak poin 0", () => {
    expect(
      questionSchema.safeParse({ ...question(1), points: 0 }).success,
    ).toBe(false);
  });
});

describe("quizDetailSchema", () => {
  it("menolak daftar soal kosong", () => {
    expect(
      quizDetailSchema.safeParse({ quizId: "quiz-1", questions: [] }).success,
    ).toBe(false);
  });

  it("menerima minimal satu soal valid", () => {
    expect(
      quizDetailSchema.safeParse({ quizId: "quiz-1", questions: [question(1)] })
        .success,
    ).toBe(true);
  });
});
