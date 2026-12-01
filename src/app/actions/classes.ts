"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/access";
import {
  classSchema,
  enrollSchema,
  type ActionResult,
} from "@/lib/validators/class";

function revalidateClasses() {
  revalidatePath("/admin/kelas");
  revalidatePath("/guru/kelas");
  revalidatePath("/siswa/kelas");
}

export async function createClassAction(
  _prev: ActionResult | undefined,
  formData: FormData,
): Promise<ActionResult> {
  await requireRole("ADMIN");

  const parsed = classSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description") || undefined,
    teacherId: formData.get("teacherId"),
  });

  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message };
  }

  try {
    await prisma.class.create({
      data: {
        name: parsed.data.name,
        description: parsed.data.description || null,
        teacherId: parsed.data.teacherId,
      },
    });
  } catch {
    return { ok: false, error: "Gagal menyimpan kelas" };
  }

  revalidateClasses();
  return { ok: true, message: "Kelas berhasil dibuat" };
}

export async function updateClassAction(
  _prev: ActionResult | undefined,
  formData: FormData,
): Promise<ActionResult> {
  await requireRole("ADMIN");

  const id = String(formData.get("id") ?? "");
  const parsed = classSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description") || undefined,
    teacherId: formData.get("teacherId"),
  });

  if (!id) return { ok: false, error: "Kelas tidak ditemukan" };
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message };
  }

  try {
    await prisma.class.update({
      where: { id },
      data: {
        name: parsed.data.name,
        description: parsed.data.description || null,
        teacherId: parsed.data.teacherId,
      },
    });
  } catch {
    return { ok: false, error: "Gagal memperbarui kelas" };
  }

  revalidateClasses();
  return { ok: true, message: "Kelas berhasil diperbarui" };
}

export async function deleteClassAction(formData: FormData) {
  await requireRole("ADMIN");
  const id = String(formData.get("id") ?? "");
  if (!id) return;

  await prisma.class.delete({ where: { id } });
  revalidateClasses();
}

export async function enrollStudentAction(
  _prev: ActionResult | undefined,
  formData: FormData,
): Promise<ActionResult> {
  const session = await requireRole("ADMIN", "GURU");

  const parsed = enrollSchema.safeParse({
    classId: formData.get("classId"),
    studentId: formData.get("studentId"),
  });

  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message };
  }

  if (session.user.role === "GURU") {
    const owned = await prisma.class.findFirst({
      where: { id: parsed.data.classId, teacherId: session.user.id },
      select: { id: true },
    });
    if (!owned) return { ok: false, error: "Anda bukan pengampu kelas ini" };
  }

  const student = await prisma.user.findFirst({
    where: { id: parsed.data.studentId, role: "SISWA" },
    select: { id: true },
  });
  if (!student) return { ok: false, error: "Siswa tidak ditemukan" };

  try {
    await prisma.enrollment.create({
      data: {
        classId: parsed.data.classId,
        studentId: parsed.data.studentId,
      },
    });
  } catch {
    return { ok: false, error: "Siswa sudah terdaftar di kelas ini" };
  }

  revalidateClasses();
  revalidatePath(`/admin/kelas/${parsed.data.classId}`);
  revalidatePath(`/guru/kelas/${parsed.data.classId}`);
  return { ok: true, message: "Siswa berhasil didaftarkan" };
}

export async function unenrollStudentAction(formData: FormData) {
  const session = await requireRole("ADMIN", "GURU");
  const enrollmentId = String(formData.get("enrollmentId") ?? "");
  if (!enrollmentId) return;

  const enrollment = await prisma.enrollment.findUnique({
    where: { id: enrollmentId },
    select: { classId: true, class: { select: { teacherId: true } } },
  });
  if (!enrollment) return;

  if (
    session.user.role === "GURU" &&
    enrollment.class.teacherId !== session.user.id
  ) {
    return;
  }

  await prisma.enrollment.delete({ where: { id: enrollmentId } });
  revalidateClasses();
  revalidatePath(`/admin/kelas/${enrollment.classId}`);
  revalidatePath(`/guru/kelas/${enrollment.classId}`);
}
