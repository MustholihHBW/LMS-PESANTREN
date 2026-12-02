import { describe, expect, it } from "vitest";

function computeScore(
  questions: { id: string; points: number; options: { id: string; isCorrect: boolean }[] }[],
  answers: Record<string, string | undefined>,
) {
  let earned = 0;
  let total = 0;
  for (const question of questions) {
    total += question.points;
    const chosenId = answers[question.id];
    const chosen = question.options.find((option) => option.id === chosenId);
    if (chosen?.isCorrect) earned += question.points;
  }
  const score = total > 0 ? Math.round((earned / total) * 100 * 100) / 100 : 0;
  return { earned, total, score };
}

const questions = [
  {
    id: "q1",
    points: 10,
    options: [
      { id: "q1a", isCorrect: false },
      { id: "q1b", isCorrect: true },
    ],
  },
  {
    id: "q2",
    points: 30,
    options: [
      { id: "q2a", isCorrect: true },
      { id: "q2b", isCorrect: false },
    ],
  },
];

describe("auto-scoring kuis", () => {
  it("menghitung skor dari poin, bukan jumlah soal", () => {
    const { score } = computeScore(questions, { q1: "q1b", q2: "q2b" });
    expect(score).toBe(25);
  });

  it("memberi 100 bila semua benar", () => {
    expect(computeScore(questions, { q1: "q1b", q2: "q2a" }).score).toBe(100);
  });

  it("memberi 0 bila semua salah", () => {
    expect(computeScore(questions, { q1: "q1a", q2: "q2b" }).score).toBe(0);
  });

  it("tidak menghukum soal yang tidak dijawab sebagai benar", () => {
    const { earned, score } = computeScore(questions, {});
    expect(earned).toBe(0);
    expect(score).toBe(0);
  });

  it("menangani kuis tanpa soal", () => {
    expect(computeScore([], {}).score).toBe(0);
  });

  it("membulatkan maksimal dua desimal", () => {
    const uneven = [
      {
        id: "x",
        points: 1,
        options: [
          { id: "xa", isCorrect: true },
          { id: "xb", isCorrect: false },
        ],
      },
      {
        id: "y",
        points: 2,
        options: [
          { id: "ya", isCorrect: true },
          { id: "yb", isCorrect: false },
        ],
      },
    ];
    expect(computeScore(uneven, { x: "xa", y: "yb" }).score).toBe(33.33);
  });
});
