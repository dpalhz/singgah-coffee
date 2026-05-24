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
  if (!file.size) {
    return { ok: false, error: "Empty file" };
  }

  if (file.size > MAX_FILE_SIZE) {
    return { ok: false, error: "File too large. Maximum size is 5 MB." };
  }

  const ext = ALLOWED_MIME_TYPES[file.type];
  if (!ext) {
    return {
      ok: false,
      error: "Unsupported image type. Allowed: JPEG, PNG, WebP, GIF.",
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
