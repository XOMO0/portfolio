"use client";

import { GripVertical, Save } from "lucide-react";
import Image from "next/image";
import { useState, useTransition } from "react";
import { bulkSaveProjectMedia, deleteProjectMedia, setProjectCover } from "@/app/admin/mutations";
import { ConfirmSubmitButton } from "@/components/confirm-submit";

export type EditableMedia = {
  id: string;
  storage_path: string;
  url: string;
  caption: string | null;
  alt_text: string;
  sort_order: number;
};

export function ProjectMediaList({
  projectId,
  items: initialItems,
  coverPath,
}: {
  projectId: string;
  items: EditableMedia[];
  coverPath: string | null;
}) {
  const [items, setItems] = useState(initialItems);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [savedNote, setSavedNote] = useState("");
  const [pending, startTransition] = useTransition();

  if (!items.length) return <p className="admin-empty">No images have been uploaded for this project.</p>;

  function moveItem(from: number, to: number) {
    if (from === to || from < 0 || to < 0 || to >= items.length) return;
    setItems((prev) => {
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next.map((item, idx) => ({ ...item, sort_order: idx }));
    });
    setSavedNote("");
  }

  function updateField(id: string, field: "alt_text" | "caption", value: string) {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, [field]: value } : item)));
    setSavedNote("");
  }

  function saveAll() {
    startTransition(async () => {
      await bulkSaveProjectMedia(
        projectId,
        items.map((item, index) => ({
          id: item.id,
          alt_text: item.alt_text,
          caption: item.caption ?? "",
          sort_order: index,
        })),
      );
      setSavedNote("Order and captions saved.");
    });
  }

  return (
    <div className="media-bulk-wrap">
      <div className="media-bulk-toolbar">
        <p>Drag cards to reorder or edit captions &amp; alt text in bulk, then save all.</p>
        <div className="media-bulk-actions">
          {savedNote ? <span className="form-feedback success">{savedNote}</span> : null}
          <button type="button" className="button button-primary" disabled={pending} onClick={saveAll}>
            <Save size={14} strokeWidth={1.5} aria-hidden="true" />
            <span>{pending ? "Saving..." : "Save order & captions"}</span>
          </button>
        </div>
      </div>

      <div className="admin-media-grid">
        {items.map((item, index) => (
          <article
            className={`admin-media-item ${dragIndex === index ? "is-dragging" : ""}`}
            key={item.id}
            draggable
            onDragStart={() => setDragIndex(index)}
            onDragOver={(event) => event.preventDefault()}
            onDrop={() => {
              if (dragIndex !== null) moveItem(dragIndex, index);
              setDragIndex(null);
            }}
            onDragEnd={() => setDragIndex(null)}
          >
            <Image
              src={item.url}
              alt={item.alt_text || item.caption || "Project image preview"}
              width={1200}
              height={800}
              sizes="(max-width: 700px) 100vw, 50vw"
              unoptimized
            />
            <div className="admin-media-controls">
              <div className="media-card-top">
                <span className="drag-handle" title="Drag to reorder">
                  <GripVertical size={14} strokeWidth={1.5} aria-hidden="true" /> #{index + 1}
                </span>
                <span className={`media-cover-label ${coverPath === item.storage_path ? "is-cover" : ""}`}>
                  {coverPath === item.storage_path ? "Cover image" : `Slide ${index + 1}`}
                </span>
              </div>

              <div className="admin-form media-meta-form">
                <label>
                  Alt text
                  <input
                    value={item.alt_text}
                    maxLength={240}
                    onChange={(event) => updateField(item.id, "alt_text", event.target.value)}
                  />
                </label>
                <label>
                  Caption
                  <input
                    value={item.caption ?? ""}
                    maxLength={240}
                    onChange={(event) => updateField(item.id, "caption", event.target.value)}
                  />
                </label>
              </div>

              <div className="media-action-row">
                <button type="button" className="mini-action" disabled={index === 0} onClick={() => moveItem(index, index - 1)}>
                  Move left
                </button>
                <button type="button" className="mini-action" disabled={index === items.length - 1} onClick={() => moveItem(index, index + 1)}>
                  Move right
                </button>
                <form action={setProjectCover}>
                  <input type="hidden" name="project_id" value={projectId} />
                  <input type="hidden" name="storage_path" value={item.storage_path} />
                  <button type="submit" className="mini-action">
                    Set cover
                  </button>
                </form>
                <form action={deleteProjectMedia}>
                  <input type="hidden" name="id" value={item.id} />
                  <input type="hidden" name="project_id" value={projectId} />
                  <ConfirmSubmitButton className="mini-action danger-text" message="Delete this image permanently?">
                    Delete
                  </ConfirmSubmitButton>
                </form>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
