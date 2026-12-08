"use client";

import { useEffect, useRef, useState, useTransition, type FormEvent } from "react";
import Image from "next/image";
import { uploadProjectMedia, type UploadState } from "@/app/admin/mutations";

const initial: UploadState = { status: "idle", message: "" };

export function ProjectMediaUpload({ projectId }: { projectId: string }) {
  const [state, uploadAction] = useState<UploadState>(initial);
  const [pending, startTransition] = useTransition();
  const [progress, setProgress] = useState(0);
  const [preview, setPreview] = useState("");
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.current) return;
    const data = new FormData(form.current);
    setProgress(25);

    startTransition(async () => {
      setProgress(65);
      const result = await uploadProjectMedia(initial, data);
      setProgress(result.status === "success" ? 100 : 0);
      uploadAction(result);
      if (result.status === "success") {
        form.current?.reset();
        setPreview("");
        window.setTimeout(() => setProgress(0), 1200);
      }
    });
  }

  return (
    <form ref={form} className="media-upload-form" onSubmit={submit}>
      <input type="hidden" name="project_id" value={projectId} />
      <label>
        Choose image
        <input
          type="file"
          name="file"
          accept="image/jpeg,image/png,image/webp"
          required
          onChange={(event) => {
            const selected = event.target.files?.[0] ?? null;
            setPreview(selected ? URL.createObjectURL(selected) : "");
          }}
        />
        <small>JPG, PNG or WebP under 8 MB. Server validates magic bytes and strips EXIF/location metadata automatically.</small>
      </label>

      {preview ? (
        <Image className="upload-preview" src={preview} width={800} height={600} unoptimized alt="Selected upload preview" />
      ) : null}

      <div className="form-row">
        <label>
          Alt text
          <input name="alt_text" maxLength={240} placeholder="Describe what this image shows" />
        </label>
        <label>
          Caption
          <input name="caption" maxLength={240} placeholder="Optional caption" />
        </label>
      </div>
      <label className="check-label">
        <input type="checkbox" name="make_cover" /> Use as project cover
      </label>

      {progress > 0 ? (
        <div className="upload-progress-track" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
          <div className="upload-progress-fill" style={{ width: `${progress}%` }} />
        </div>
      ) : null}

      <button className="button button-primary" type="submit" disabled={pending}>
        {pending ? "Uploading & stripping EXIF..." : "Upload image"} <span aria-hidden="true">↗</span>
      </button>
      {state.message ? <p className={`form-feedback ${state.status}`}>{state.message}</p> : null}
    </form>
  );
}
