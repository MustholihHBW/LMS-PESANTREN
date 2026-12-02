import { z } from "zod";

const roleEnum = z.enum(["ADMIN", "GURU", "SISWA"], {
  error: "Role tidak valid",
});

const passwordField = z
  .string()
  .min(8, "Password minimal 8 karakter")
  .max(72, "Password maksimal 72 karakter");

export const createUserSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Nama minimal 2 karakter")
    .max(100, "Nama maksimal 100 karakter"),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Email tidak valid")
    .max(150, "Email maksimal 150 karakter"),
  password: passwordField,
  role: roleEnum,
});

export const updateUserSchema = z.object({
  id: z.string().trim().min(1, "Pengguna tidak ditemukan"),
  name: z
    .string()
    .trim()
    .min(2, "Nama minimal 2 karakter")
    .max(100, "Nama maksimal 100 karakter"),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Email tidak valid")
    .max(150, "Email maksimal 150 karakter"),
  role: roleEnum,
  password: z
    .string()
    .max(72, "Password maksimal 72 karakter")
    .optional()
    .or(z.literal(""))
    .refine(
      (value) => !value || value.length >= 8,
      "Password minimal 8 karakter",
    ),
});

export type UserActionResult = {
  ok: boolean;
  error?: string;
  message?: string;
};
