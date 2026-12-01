import { z } from "zod";

const dueDateField = z
  .string()
  .trim()
  .min(1, "Batas waktu wajib diisi")
  .refine(
    (value) => !Number.isNaN(new Date(value).getTime()),
    "Format tanggal tidak valid",
  );

export const assignmentSchema = z.object({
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
  dueDate: dueDateField,
  linkUrl: z
    .string()
    .trim()
    .url("URL tidak valid")
    .optional()
    .or(z.literal("")),
});

export const submissionSchema = z.object({
  assignmentId: z.string().trim().min(1, "Tugas tidak ditemukan"),
  content: z
    .string()
    .trim()
    .max(5000, "Jawaban maksimal 5000 karakter")
    .optional(),
  linkUrl: z
    .string()
    .trim()
    .url("URL tidak valid")
    .optional()
    .or(z.literal("")),
});

export type AssignmentActionResult = {
  ok: boolean;
  error?: string;
  message?: string;
};
