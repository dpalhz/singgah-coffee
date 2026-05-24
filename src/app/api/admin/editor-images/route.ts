import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";

const uploadDir = path.join(process.cwd(), "public", "uploads", "editor");

const ALLOWED_MIME_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

function extensionFromMime(mime: string): string | null {
  return ALLOWED_MIME_TYPES[mime] ?? null;
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File) || !file.size) {
    return NextResponse.json({ error: "Invalid file" }, { status: 400 });
  }

  const ext = extensionFromMime(file.type);
  if (!ext) {
    return NextResponse.json(
      { error: "Unsupported image type. Allowed: JPEG, PNG, WebP, GIF." },
      { status: 400 },
    );
  }

  await mkdir(uploadDir, { recursive: true });

  const fileName = `editor-${Date.now()}-${randomUUID()}.${ext}`;
  const outputPath = path.join(uploadDir, fileName);
  const bytes = Buffer.from(await file.arrayBuffer());

  await writeFile(outputPath, bytes);

  return NextResponse.json({ url: `/uploads/editor/${fileName}` });
}
