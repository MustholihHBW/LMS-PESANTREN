import { z } from "zod";

export const classSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Nama kelas minimal 2 karakter")
    .max(100, "Nama kelas maksimal 100 karakter"),
  description: z
    .string()
    .trim()
    .max(2000, "Deskripsi maksimal 2000 karakter")
    .optional(),
  teacherId: z.string().trim().min(1, "Pilih guru pengampu"),
});

export const enrollSchema = z.object({
  classId: z.string().trim().min(1),
  studentId: z.string().trim().min(1, "Pilih siswa"),
});

export type ActionResult = {
  ok: boolean;
  error?: string;
  message?: string;
};
