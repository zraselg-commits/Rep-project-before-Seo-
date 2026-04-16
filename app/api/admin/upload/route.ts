import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@lib/auth";
import { getStorageBucket, isStorageConfigured } from "@lib/firebase-admin";
import * as fs from "fs";
import * as path from "path";

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/svg+xml",
  "image/ico",
  "image/x-icon",
];
const MAX_SIZE = 5 * 1024 * 1024; // 5 MB

export async function POST(req: NextRequest) {
  const { user, error, status } = await requireAdmin(req);
  if (!user) return NextResponse.json({ error }, { status });

  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    if (!file) return NextResponse.json({ error: "No file provided" }, { status: 400 });

    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json(
        { error: "Only image files are allowed (JPG, PNG, WebP, GIF, SVG)" },
        { status: 400 }
      );
    }

    if (file.size > MAX_SIZE) {
      return NextResponse.json({ error: "File too large (max 5MB)" }, { status: 400 });
    }

    const ext = (file.name.split(".").pop() || "jpg").toLowerCase();
    const safeName = file.name.replace(/[^a-zA-Z0-9.-]/g, "_").toLowerCase();
    const timestamp = Date.now();
    const filename = `${timestamp}_${safeName}`;
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // ── Firebase Storage (preferred) ─────────────────────────────────────────
    if (isStorageConfigured()) {
      try {
        const storage = getStorageBucket();
        const bucket = storage.bucket();
        const remotePath = `uploads/${filename}`;
        const fileRef = bucket.file(remotePath);

        await fileRef.save(buffer, {
          metadata: {
            contentType: file.type,
            cacheControl: "public, max-age=31536000",
          },
        });

        await fileRef.makePublic();
        const publicUrl = `https://storage.googleapis.com/${bucket.name}/${remotePath}`;

        return NextResponse.json({ url: publicUrl, filename, storage: "firebase" }, { status: 201 });
      } catch (storageErr) {
        console.error("Firebase Storage upload failed, falling back to local:", storageErr);
        // fall through to local
      }
    }

    // ── Local disk fallback (dev without Firebase) ────────────────────────────
    if (!fs.existsSync(UPLOAD_DIR)) {
      fs.mkdirSync(UPLOAD_DIR, { recursive: true });
    }
    const filePath = path.join(UPLOAD_DIR, filename);
    fs.writeFileSync(filePath, buffer);
    const publicUrl = `/uploads/${filename}`;

    return NextResponse.json({ url: publicUrl, filename, storage: "local" }, { status: 201 });
  } catch (err) {
    console.error("Upload error:", err);
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
