import { z } from "zod";

export const materialSchema = z.object({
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
  linkUrl: z
    .string()
    .trim()
    .url("URL tidak valid")
    .optional()
    .or(z.literal("")),
});

export type MaterialActionResult = {
  ok: boolean;
  error?: string;
  message?: string;
};
