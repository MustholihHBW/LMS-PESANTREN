"use server";

import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/access";
import {
  createUserSchema,
  updateUserSchema,
  type UserActionResult,
} from "@/lib/validators/user";

function revalidateUsers() {
  revalidatePath("/admin/pengguna");
  revalidatePath("/admin/kelas");
}

export async function createUserAction(
  _prev: UserActionResult | undefined,
  formData: FormData,
): Promise<UserActionResult> {
  await requireRole("ADMIN");

  const parsed = createUserSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    role: formData.get("role"),
  });

  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message };
  }

  const { name, email, password, role } = parsed.data;

  const existing = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });
  if (existing) {
    return { ok: false, error: "Email sudah terdaftar" };
  }

  try {
    await prisma.user.create({
      data: {
        name,
        email,
        password: await bcrypt.hash(password, 10),
        role,
      },
    });
  } catch {
    return { ok: false, error: "Gagal menyimpan pengguna" };
  }

  revalidateUsers();
  return { ok: true, message: "Pengguna berhasil dibuat" };
}

export async function updateUserAction(
  _prev: UserActionResult | undefined,
  formData: FormData,
): Promise<UserActionResult> {
  const session = await requireRole("ADMIN");

  const parsed = updateUserSchema.safeParse({
    id: formData.get("id"),
    name: formData.get("name"),
    email: formData.get("email"),
    role: formData.get("role"),
    password: formData.get("password") ?? "",
  });

  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message };
  }

  const { id, name, email, role, password } = parsed.data;

  const target = await prisma.user.findUnique({
    where: { id },
    select: { id: true, role: true },
  });
  if (!target) return { ok: false, error: "Pengguna tidak ditemukan" };

  const emailOwner = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });
  if (emailOwner && emailOwner.id !== id) {
    return { ok: false, error: "Email sudah dipakai pengguna lain" };
  }

  if (target.id === session.user.id && role !== "ADMIN") {
    return {
      ok: false,
      error: "Anda tidak dapat mengubah role akun Anda sendiri",
    };
  }

  if (target.role === "GURU" && role !== "GURU") {
    const taught = await prisma.class.count({ where: { teacherId: id } });
    if (taught > 0) {
      return {
        ok: false,
        error:
          "Guru ini masih mengampu kelas. Pindahkan kelasnya ke guru lain terlebih dahulu.",
      };
    }
  }

  try {
    await prisma.user.update({
      where: { id },
      data: {
        name,
        email,
        role,
        ...(password ? { password: await bcrypt.hash(password, 10) } : {}),
      },
    });
  } catch {
    return { ok: false, error: "Gagal memperbarui pengguna" };
  }

  revalidateUsers();
  return { ok: true, message: "Pengguna berhasil diperbarui" };
}

export async function deleteUserAction(formData: FormData) {
  const session = await requireRole("ADMIN");
  const id = String(formData.get("id") ?? "");
  if (!id) return;

  if (id === session.user.id) return;

  const taught = await prisma.class.count({ where: { teacherId: id } });
  if (taught > 0) return;

  await prisma.user.delete({ where: { id } });
  revalidateUsers();
}
