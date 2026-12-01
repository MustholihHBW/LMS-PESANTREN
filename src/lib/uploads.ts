import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

const EXTENSION_BY_TYPE: Record<string, string> = {
  "application/pdf": "pdf",
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "application/msword": "doc",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
    "docx",
  "application/vnd.ms-powerpoint": "ppt",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation":
    "pptx",
  "application/vnd.ms-excel": "xls",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "xlsx",
  "text/plain": "txt",
  "application/zip": "zip",
};

export const ALLOWED_UPLOAD_TYPES = Object.keys(EXTENSION_BY_TYPE);

export class UploadError extends Error {}

function uploadDir(subdir: string) {
  return path.join(process.cwd(), "public", "uploads", subdir);
}

export async function saveUploadedFile(
  file: File,
  subdir: string,
): Promise<string> {
  const extension = EXTENSION_BY_TYPE[file.type];
  if (!extension) {
    throw new UploadError("Tipe file tidak didukung");
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new UploadError("Ukuran file maksimal 10MB");
  }

  const fileName = `${randomUUID()}.${extension}`;
  const dir = uploadDir(subdir);

  await mkdir(dir, { recursive: true });
  await writeFile(
    path.join(dir, fileName),
    Buffer.from(await file.arrayBuffer()),
  );

  return `/uploads/${subdir}/${fileName}`;
}

export async function removeUploadedFile(
  fileUrl: string | null | undefined,
  subdir: string,
) {
  const prefix = `/uploads/${subdir}/`;
  if (!fileUrl || !fileUrl.startsWith(prefix)) return;

  const fileName = path.basename(fileUrl);
  await unlink(path.join(uploadDir(subdir), fileName)).catch(() => undefined);
}
