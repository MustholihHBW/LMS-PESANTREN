import { z } from "zod";

const optionalDate = z
  .string()
  .trim()
  .optional()
  .or(z.literal(""))
  .refine(
    (value) => !value || !Number.isNaN(new Date(value).getTime()),
    "Format tanggal tidak valid",
  );

export const quizSchema = z.object({
  classId: z.string().trim().min(1, "Kelas wajib dipilih"),
  title: z
    .string()
    .trim()
    .min(2, "Judul minimal 2 karakter")
    .max(200, "Judul maksimal 200 karakter"),
  description: z
    .string()
    .trim()
    .max(5000, "Deskripsi maksimal 5000 karakter")
    .optional(),
  durationMinutes: z.coerce
    .number({ error: "Durasi harus berupa angka" })
    .int("Durasi harus bilangan bulat")
    .min(1, "Durasi minimal 1 menit")
    .max(600, "Durasi maksimal 600 menit"),
  startAt: optionalDate,
  endAt: optionalDate,
});

export const optionSchema = z.object({
  text: z.string().trim().min(1, "Teks pilihan wajib diisi"),
  isCorrect: z.boolean(),
});

export const questionSchema = z
  .object({
    text: z.string().trim().min(3, "Soal minimal 3 karakter"),
    points: z.coerce
      .number({ error: "Poin harus berupa angka" })
      .int("Poin harus bilangan bulat")
      .min(1, "Poin minimal 1")
      .max(100, "Poin maksimal 100"),
    options: z
      .array(optionSchema)
      .min(2, "Minimal 2 pilihan jawaban")
      .max(6, "Maksimal 6 pilihan jawaban"),
  })
  .refine(
    (question) =>
      question.options.filter((option) => option.isCorrect).length === 1,
    "Tentukan tepat satu jawaban benar",
  );

export const quizDetailSchema = z.object({
  quizId: z.string().trim().min(1),
  questions: z.array(questionSchema).min(1, "Minimal 1 soal"),
});

export const submittedAnswersSchema = z.record(
  z.string(),
  z.string().optional(),
);

export type QuizActionResult = {
  ok: boolean;
  error?: string;
  message?: string;
};
