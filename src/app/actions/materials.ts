"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/access";
import {
  materialSchema,
  type MaterialActionResult,
} from "@/lib/validators/material";
import {
  saveUploadedFile,
  removeUploadedFile,
  UploadError,
} from "@/lib/uploads";

const SUBDIR = "materials";

function revalidateMaterialPaths(classId: string) {
  revalidatePath("/guru/materi");
  revalidatePath(`/guru/kelas/${classId}`);
  revalidatePath(`/siswa/kelas/${classId}`);
}

export async function createMaterialAction(
  _prev: MaterialActionResult | undefined,
  formData: FormData,
): Promise<MaterialActionResult> {
  const session = await requireRole("GURU");

  const parsed = materialSchema.safeParse({
    classId: formData.get("classId"),
    title: formData.get("title"),
    description: formData.get("description") || undefined,
    linkUrl: formData.get("linkUrl") || "",
  });

  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message };
  }

  const { classId, title, description, linkUrl } = parsed.data;

  const owns = await prisma.class.findFirst({
    where: { id: classId, teacherId: session.user.id },
    select: { id: true },
  });
  if (!owns) {
    return { ok: false, error: "Anda bukan pengampu kelas ini" };
  }

  const fileField = formData.get("file");
  const file = fileField instanceof File && fileField.size > 0 ? fileField : null;

  let fileUrl: string | null = null;
  if (file) {
    try {
      fileUrl = await saveUploadedFile(file, SUBDIR);
    } catch (error) {
      return {
        ok: false,
        error:
          error instanceof UploadError ? error.message : "Gagal mengunggah file",
      };
    }
  } else if (linkUrl) {
    fileUrl = linkUrl;
  }

  try {
    await prisma.material.create({
      data: { classId, title, description: description || null, fileUrl },
    });
  } catch {
    await removeUploadedFile(fileUrl, SUBDIR);
    return { ok: false, error: "Gagal menyimpan materi" };
  }

  revalidateMaterialPaths(classId);
  return { ok: true, message: "Materi berhasil ditambahkan" };
}

export async function deleteMaterialAction(formData: FormData) {
  const session = await requireRole("GURU");
  const id = String(formData.get("id") ?? "");
  if (!id) return;

  const material = await prisma.material.findUnique({
    where: { id },
    select: {
      fileUrl: true,
      classId: true,
      class: { select: { teacherId: true } },
    },
  });
  if (!material) return;
  if (material.class.teacherId !== session.user.id) return;

  await prisma.material.delete({ where: { id } });
  await removeUploadedFile(material.fileUrl, SUBDIR);

  revalidateMaterialPaths(material.classId);
}
