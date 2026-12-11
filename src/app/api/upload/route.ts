import { randomUUID } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";

const ALLOWED_TYPES: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/svg+xml": "svg",
  "application/pdf": "pdf",
};

const MAX_BYTES = 5 * 1024 * 1024; // 5MB

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "File exceeds 5MB limit" },
        { status: 400 }
      );
    }

    const ext = ALLOWED_TYPES[file.type];
    if (!ext) {
      return NextResponse.json(
        { error: "Unsupported file type. Upload PNG, JPG, WEBP, SVG, or PDF." },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    try {
      const uploadDir = path.join(process.cwd(), "public", "uploads");
      await mkdir(uploadDir, { recursive: true });

      const filename = `${randomUUID()}.${ext}`;
      await writeFile(path.join(uploadDir, filename), buffer);

      return NextResponse.json({ url: `/uploads/${filename}` }, { status: 201 });
    } catch {
      // Fallback for read-only serverless filesystems (e.g. Vercel)
      if (buffer.byteLength <= 1.5 * 1024 * 1024) {
        const dataUrl = `data:${file.type};base64,${buffer.toString("base64")}`;
        return NextResponse.json({ url: dataUrl }, { status: 201 });
      }
      throw new Error("Storage directory is read-only and file exceeds 1.5MB inline fallback");
    }
  } catch (err) {
    console.error("[Upload error]", err);
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}
