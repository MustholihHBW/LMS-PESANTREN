"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/access";
import { gradeSchema, type GradeActionResult } from "@/lib/validators/grade";

function revalidateGradePaths(classId: string, assignmentId: string) {
  revalidatePath(`/guru/tugas/${assignmentId}`);
  revalidatePath("/guru/tugas");
  revalidatePath("/siswa/nilai");
  revalidatePath("/admin/nilai");
  revalidatePath(`/siswa/kelas/${classId}`);
}

export async function gradeSubmissionAction(
  _prev: GradeActionResult | undefined,
  formData: FormData,
): Promise<GradeActionResult> {
  const session = await requireRole("GURU");

  const parsed = gradeSchema.safeParse({
    submissionId: formData.get("submissionId"),
    score: formData.get("score"),
    feedback: formData.get("feedback") || undefined,
  });

  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message };
  }

  const { submissionId, score, feedback } = parsed.data;

  const submission = await prisma.submission.findUnique({
    where: { id: submissionId },
    select: {
      studentId: true,
      assignmentId: true,
      assignment: {
        select: {
          classId: true,
          class: { select: { teacherId: true } },
        },
      },
    },
  });

  if (!submission) {
    return { ok: false, error: "Pengumpulan tidak ditemukan" };
  }

  const { classId } = submission.assignment;
  if (submission.assignment.class.teacherId !== session.user.id) {
    return { ok: false, error: "Anda bukan pengampu kelas ini" };
  }

  try {
    await prisma.grade.upsert({
      where: {
        studentId_assignmentId: {
          studentId: submission.studentId,
          assignmentId: submission.assignmentId,
        },
      },
      update: { score, feedback: feedback || null, gradedAt: new Date() },
      create: {
        studentId: submission.studentId,
        classId,
        assignmentId: submission.assignmentId,
        score,
        feedback: feedback || null,
      },
    });
  } catch {
    return { ok: false, error: "Gagal menyimpan nilai" };
  }

  revalidateGradePaths(classId, submission.assignmentId);
  return { ok: true, message: "Nilai berhasil disimpan" };
}

export async function deleteGradeAction(formData: FormData) {
  const session = await requireRole("GURU");
  const id = String(formData.get("id") ?? "");
  if (!id) return;

  const grade = await prisma.grade.findUnique({
    where: { id },
    select: {
      classId: true,
      assignmentId: true,
      class: { select: { teacherId: true } },
    },
  });
  if (!grade || grade.class.teacherId !== session.user.id) return;

  await prisma.grade.delete({ where: { id } });

  if (grade.assignmentId) {
    revalidateGradePaths(grade.classId, grade.assignmentId);
  }
}
