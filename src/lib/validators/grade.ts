import { z } from "zod";

export const gradeSchema = z.object({
  submissionId: z.string().trim().min(1, "Pengumpulan tidak ditemukan"),
  score: z.coerce
    .number({ error: "Nilai harus berupa angka" })
    .min(0, "Nilai minimal 0")
    .max(100, "Nilai maksimal 100"),
  feedback: z
    .string()
    .trim()
    .max(2000, "Catatan maksimal 2000 karakter")
    .optional(),
});

export type GradeActionResult = {
  ok: boolean;
  error?: string;
  message?: string;
};
