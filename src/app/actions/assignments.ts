"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/access";
import {
  assignmentSchema,
  submissionSchema,
  type AssignmentActionResult,
} from "@/lib/validators/assignment";
import {
  removeUploadedFile,
  saveUploadedFile,
  UploadError,
} from "@/lib/uploads";

const ASSIGNMENT_SUBDIR = "assignments";
const SUBMISSION_SUBDIR = "submissions";

function revalidateAssignmentPaths(classId: string, assignmentId?: string) {
  revalidatePath("/guru/tugas");
  revalidatePath("/siswa/tugas");
  revalidatePath(`/guru/kelas/${classId}`);
  revalidatePath(`/siswa/kelas/${classId}`);
  if (assignmentId) {
    revalidatePath(`/guru/tugas/${assignmentId}`);
    revalidatePath(`/siswa/tugas/${assignmentId}`);
  }
}

function readFile(formData: FormData): File | null {
  const field = formData.get("file");
  return field instanceof File && field.size > 0 ? field : null;
}

async function uploadOrLink(
  formData: FormData,
  subdir: string,
  linkUrl: string | undefined,
): Promise<string | null> {
  const file = readFile(formData);
  if (file) return saveUploadedFile(file, subdir);
  return linkUrl ? linkUrl : null;
}

export async function createAssignmentAction(
  _prev: AssignmentActionResult | undefined,
  formData: FormData,
): Promise<AssignmentActionResult> {
  const session = await requireRole("GURU");

  const parsed = assignmentSchema.safeParse({
    classId: formData.get("classId"),
    title: formData.get("title"),
    description: formData.get("description") || undefined,
    dueDate: formData.get("dueDate"),
    linkUrl: formData.get("linkUrl") || "",
  });

  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message };
  }

  const { classId, title, description, dueDate, linkUrl } = parsed.data;

  const owns = await prisma.class.findFirst({
    where: { id: classId, teacherId: session.user.id },
    select: { id: true },
  });
  if (!owns) {
    return { ok: false, error: "Anda bukan pengampu kelas ini" };
  }

  let fileUrl: string | null = null;
  try {
    fileUrl = await uploadOrLink(formData, ASSIGNMENT_SUBDIR, linkUrl);
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof UploadError ? error.message : "Gagal mengunggah file",
    };
  }

  let assignmentId: string;
  try {
    const created = await prisma.assignment.create({
      data: {
        classId,
        title,
        description: description || null,
        dueDate: new Date(dueDate),
        fileUrl,
      },
      select: { id: true },
    });
    assignmentId = created.id;
  } catch {
    await removeUploadedFile(fileUrl, ASSIGNMENT_SUBDIR);
    return { ok: false, error: "Gagal menyimpan tugas" };
  }

  revalidateAssignmentPaths(classId, assignmentId);
  return { ok: true, message: "Tugas berhasil dibuat" };
}

export async function updateAssignmentAction(
  _prev: AssignmentActionResult | undefined,
  formData: FormData,
): Promise<AssignmentActionResult> {
  const session = await requireRole("GURU");

  const id = String(formData.get("id") ?? "");
  const parsed = assignmentSchema.safeParse({
    classId: formData.get("classId"),
    title: formData.get("title"),
    description: formData.get("description") || undefined,
    dueDate: formData.get("dueDate"),
    linkUrl: formData.get("linkUrl") || "",
  });

  if (!id) return { ok: false, error: "Tugas tidak ditemukan" };
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message };
  }

  const existing = await prisma.assignment.findUnique({
    where: { id },
    select: { fileUrl: true, classId: true, class: { select: { teacherId: true } } },
  });
  if (!existing || existing.class.teacherId !== session.user.id) {
    return { ok: false, error: "Anda bukan pengampu kelas ini" };
  }

  const oldFileUrl = existing.fileUrl;
  let fileUrl = oldFileUrl;

  const file = readFile(formData);
  if (file) {
    try {
      fileUrl = await saveUploadedFile(file, ASSIGNMENT_SUBDIR);
    } catch (error) {
      return {
        ok: false,
        error:
          error instanceof UploadError ? error.message : "Gagal mengunggah file",
      };
    }
  } else if (parsed.data.linkUrl) {
    fileUrl = parsed.data.linkUrl;
  }

  try {
    await prisma.assignment.update({
      where: { id },
      data: {
        title: parsed.data.title,
        description: parsed.data.description || null,
        dueDate: new Date(parsed.data.dueDate),
        fileUrl,
      },
    });
  } catch {
    if (fileUrl !== oldFileUrl) {
      await removeUploadedFile(fileUrl, ASSIGNMENT_SUBDIR);
    }
    return { ok: false, error: "Gagal memperbarui tugas" };
  }

  if (fileUrl !== oldFileUrl) {
    await removeUploadedFile(oldFileUrl, ASSIGNMENT_SUBDIR);
  }

  revalidateAssignmentPaths(existing.classId, id);
  return { ok: true, message: "Tugas berhasil diperbarui" };
}

export async function deleteAssignmentAction(formData: FormData) {
  const session = await requireRole("GURU");
  const id = String(formData.get("id") ?? "");
  if (!id) return;

  const assignment = await prisma.assignment.findUnique({
    where: { id },
    select: {
      fileUrl: true,
      classId: true,
      class: { select: { teacherId: true } },
      submissions: { select: { fileUrl: true } },
    },
  });
  if (!assignment) return;
  if (assignment.class.teacherId !== session.user.id) return;

  await prisma.assignment.delete({ where: { id } });

  await removeUploadedFile(assignment.fileUrl, ASSIGNMENT_SUBDIR);
  for (const submission of assignment.submissions) {
    await removeUploadedFile(submission.fileUrl, SUBMISSION_SUBDIR);
  }

  revalidateAssignmentPaths(assignment.classId, id);
}

export async function submitAssignmentAction(
  _prev: AssignmentActionResult | undefined,
  formData: FormData,
): Promise<AssignmentActionResult> {
  const session = await requireRole("SISWA");

  const parsed = submissionSchema.safeParse({
    assignmentId: formData.get("assignmentId"),
    content: formData.get("content") || undefined,
    linkUrl: formData.get("linkUrl") || "",
  });

  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message };
  }

  const { assignmentId, content, linkUrl } = parsed.data;

  const assignment = await prisma.assignment.findUnique({
    where: { id: assignmentId },
    select: {
      id: true,
      classId: true,
      dueDate: true,
      class: { select: { enrollments: { select: { studentId: true } } } },
    },
  });
  if (!assignment) return { ok: false, error: "Tugas tidak ditemukan" };

  const enrolled = assignment.class.enrollments.some(
    (item) => item.studentId === session.user.id,
  );
  if (!enrolled) {
    return { ok: false, error: "Anda tidak terdaftar di kelas ini" };
  }

  const isLate = Date.now() > assignment.dueDate.getTime();

  let fileUrl: string | null = null;
  try {
    fileUrl = await uploadOrLink(formData, SUBMISSION_SUBDIR, linkUrl);
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof UploadError ? error.message : "Gagal mengunggah file",
    };
  }

  if (!fileUrl && !content) {
    return { ok: false, error: "Lampirkan file, tautan, atau jawaban teks" };
  }

  const existing = await prisma.submission.findUnique({
    where: {
      assignmentId_studentId: {
        assignmentId,
        studentId: session.user.id,
      },
    },
    select: { id: true, fileUrl: true },
  });

  try {
    if (existing) {
      await prisma.submission.update({
        where: { id: existing.id },
        data: {
          fileUrl,
          content: content || null,
          status: isLate ? "TERLAMBAT" : "TERKUMPUL",
          submittedAt: new Date(),
        },
      });
    } else {
      await prisma.submission.create({
        data: {
          assignmentId,
          studentId: session.user.id,
          fileUrl,
          content: content || null,
          status: isLate ? "TERLAMBAT" : "TERKUMPUL",
        },
      });
    }
  } catch {
    await removeUploadedFile(fileUrl, SUBMISSION_SUBDIR);
    return { ok: false, error: "Gagal menyimpan pengumpulan" };
  }

  if (existing && existing.fileUrl !== fileUrl) {
    await removeUploadedFile(existing.fileUrl, SUBMISSION_SUBDIR);
  }

  revalidateAssignmentPaths(assignment.classId, assignmentId);
  return {
    ok: true,
    message: isLate
      ? "Tugas dikumpulkan, tetapi melewati batas waktu"
      : "Tugas berhasil dikumpulkan",
  };
}
