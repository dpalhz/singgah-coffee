import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

/** Maximum upload file size: 5 MB */
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_MIME_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

const RECEIPT_MIME_TYPES: Record<string, string> = {
  ...ALLOWED_MIME_TYPES,
  "application/pdf": "pdf",
};

export type UploadResult = { ok: true; url: string } | { ok: false; error: string };

/**
 * Validates and saves an uploaded image file to disk.
 *
 * - Rejects non-image MIME types (only JPEG, PNG, WebP, GIF allowed)
 * - Rejects SVG explicitly
 * - Derives extension from MIME type (not filename)
 * - Enforces a 5 MB file size limit
 */
export async function saveUploadedImage(
  file: File,
  subDir: string,
  prefix = "img",
): Promise<UploadResult> {
  return saveUploadedFile(file, subDir, prefix, ALLOWED_MIME_TYPES, "JPEG, PNG, WebP, GIF");
}

/** Saves an expense receipt as an image or PDF using the shared local upload storage. */
export async function saveUploadedReceipt(
  file: File,
  subDir = "expenses",
  prefix = "receipt",
): Promise<UploadResult> {
  return saveUploadedFile(file, subDir, prefix, RECEIPT_MIME_TYPES, "JPEG, PNG, WebP, GIF, PDF");
}

async function saveUploadedFile(
  file: File,
  subDir: string,
  prefix: string,
  allowedMimeTypes: Record<string, string>,
  allowedLabel: string,
): Promise<UploadResult> {
  if (!file.size) {
    return { ok: false, error: "Empty file" };
  }

  if (file.size > MAX_FILE_SIZE) {
    return { ok: false, error: "File too large. Maximum size is 5 MB." };
  }

  const ext = allowedMimeTypes[file.type];
  if (!ext) {
    return {
      ok: false,
      error: `Unsupported file type. Allowed: ${allowedLabel}.`,
    };
  }

  const uploadDir = path.join(process.cwd(), "public", "uploads", subDir);
  await mkdir(uploadDir, { recursive: true });

  const fileName = `${prefix}-${Date.now()}-${randomUUID()}.${ext}`;
  const outputPath = path.join(uploadDir, fileName);
  const bytes = Buffer.from(await file.arrayBuffer());

  await writeFile(outputPath, bytes);

  return { ok: true, url: `/uploads/${subDir}/${fileName}` };
}
