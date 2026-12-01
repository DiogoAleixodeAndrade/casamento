"use client";
import imageCompression from "browser-image-compression";
import { createBrowser } from "@/lib/supabase/browser";

export type Uploaded = { url: string; path: string; width: number | null; height: number | null; id: string | null };

async function dims(file: Blob) {
  try {
    const bmp = await createImageBitmap(file);
    const d = { width: bmp.width, height: bmp.height };
    bmp.close();
    return d;
  } catch {
    return { width: null, height: null };
  }
}

/** Comprime imagens (WebP, até 2400px) e envia ao Supabase Storage, registrando na biblioteca de mídia. */
export async function uploadFile(file: File, folder = "uploads"): Promise<Uploaded> {
  const supabase = createBrowser();
  let blob: Blob = file;
  let ext = file.name.split(".").pop()?.toLowerCase() ?? "bin";
  if (file.type.startsWith("image/") && !file.type.includes("svg") && !file.type.includes("gif")) {
    blob = await imageCompression(file, { maxWidthOrHeight: 2400, maxSizeMB: 1.2, fileType: "image/webp", initialQuality: 0.82, useWebWorker: true });
    ext = "webp";
  }
  const now = new Date();
  const path = `${folder}/${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, "0")}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from("media").upload(path, blob, {
    contentType: ext === "webp" ? "image/webp" : file.type || "application/octet-stream", cacheControl: "31536000", upsert: false,
  });
  if (error) throw new Error(error.message);
  const { data } = supabase.storage.from("media").getPublicUrl(path);
  const d = blob.type.startsWith("image/") ? await dims(blob) : { width: null, height: null };
  const { data: row } = await supabase.from("media").insert({
    path, url: data.publicUrl, mime: blob.type || file.type, size_bytes: blob.size, width: d.width, height: d.height, alt: file.name,
  }).select("id").single();
  return { url: data.publicUrl, path, width: d.width, height: d.height, id: row?.id ?? null };
}
