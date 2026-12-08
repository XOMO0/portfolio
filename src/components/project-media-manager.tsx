"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import type { FormEvent } from "react";
import Image from "next/image";
import { uploadProjectMedia, type UploadState } from "@/app/admin/mutations";

const initial: UploadState = { status: "idle", message: "" };

export function ProjectMediaUpload({ projectId }: { projectId: string }) {
  const [state, uploadAction] = useState<UploadState>(initial);
  const [pending, startTransition] = useTransition();
  const [preview, setPreview] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.current) return;
    const data = new FormData(form.current);
    if (file) {
      try { data.set("file", await optimizeImage(file), file.name.replace(/\.[^.]+$/, ".webp")); }
      catch { data.set("file", file, file.name); }
    }
    startTransition(async () => {
      const result = await uploadProjectMedia(initial, data);
      uploadAction(result);
      if (result.status === "success") { form.current?.reset(); setFile(null); setPreview(""); }
    });
  }

  return <form ref={form} className="media-upload-form" onSubmit={submit}>
    <input type="hidden" name="project_id" value={projectId} />
    <label>Choose image<input type="file" name="file" accept="image/jpeg,image/png,image/webp" required onChange={(event) => { const selected = event.target.files?.[0] ?? null; setFile(selected); setPreview(selected ? URL.createObjectURL(selected) : ""); }} /><small>JPG, PNG or WebP. Images are resized and compressed in your browser before upload.</small></label>
    {preview ? <Image className="upload-preview" src={preview} width={800} height={600} unoptimized alt="Selected upload preview" /> : null}
    <div className="form-row"><label>Alt text<input name="alt_text" maxLength={240} placeholder="Describe what this image shows" /></label><label>Caption<input name="caption" maxLength={240} placeholder="Optional caption" /></label></div>
    <label className="check-label"><input type="checkbox" name="make_cover" /> Use as project cover</label>
    <button className="button button-primary" type="submit" disabled={pending}>{pending ? "Uploading..." : "Upload image"} <span>↗</span></button>
    {state.message ? <p className={`form-feedback ${state.status}`}>{state.message}</p> : null}
  </form>;
}

async function optimizeImage(file: File): Promise<File> {
  const bitmap = await createImageBitmap(file);
  const max = 1800;
  const ratio = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * ratio);
  canvas.height = Math.round(bitmap.height * ratio);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is unavailable");
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob((value) => value ? resolve(value) : reject(new Error("Image compression failed")), "image/webp", 0.86));
  return new File([blob], file.name.replace(/\.[^.]+$/, ".webp"), { type: "image/webp" });
}
