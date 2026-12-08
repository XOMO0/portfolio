import { ConfirmSubmitButton } from "@/components/confirm-submit";
import Image from "next/image";
import { deleteProjectMedia, moveProjectMedia, setProjectCover, updateProjectMedia } from "@/app/admin/mutations";

export type EditableMedia = { id: string; storage_path: string; url: string; caption: string | null; alt_text: string; sort_order: number };

export function ProjectMediaList({ projectId, items, coverPath }: { projectId: string; items: EditableMedia[]; coverPath: string | null }) {
  if (!items.length) return <p className="admin-empty">No images have been uploaded for this project.</p>;
  return <div className="admin-media-grid">{items.map((item, index) => <article className="admin-media-item" key={item.id}>
    <Image src={item.url} alt={item.alt_text || item.caption || "Project image preview"} width={1200} height={800} sizes="(max-width: 700px) 100vw, 50vw" unoptimized />
    <div className="admin-media-controls"><span className={`media-cover-label ${coverPath === item.storage_path ? "is-cover" : ""}`}>{coverPath === item.storage_path ? "Cover image" : `Image ${index + 1}`}</span>
      <form action={setProjectCover}><input type="hidden" name="project_id" value={projectId} /><input type="hidden" name="storage_path" value={item.storage_path} /><button type="submit" className="mini-action">Set as cover</button></form>
      <form action={updateProjectMedia} className="admin-form media-meta-form"><input type="hidden" name="id" value={item.id} /><input type="hidden" name="project_id" value={projectId} /><label>Alt text<input name="alt_text" defaultValue={item.alt_text} maxLength={240} /></label><label>Caption<input name="caption" defaultValue={item.caption ?? ""} maxLength={240} /></label><label>Order<input name="sort_order" type="number" min="0" max="9999" defaultValue={item.sort_order} /></label><button type="submit" className="mini-action">Save details</button></form>
      <div className="media-action-row"><form action={moveProjectMedia}><input type="hidden" name="id" value={item.id} /><input type="hidden" name="project_id" value={projectId} /><input type="hidden" name="direction" value="up" /><button type="submit" className="mini-action" disabled={index === 0}>Move up</button></form><form action={moveProjectMedia}><input type="hidden" name="id" value={item.id} /><input type="hidden" name="project_id" value={projectId} /><input type="hidden" name="direction" value="down" /><button type="submit" className="mini-action" disabled={index === items.length - 1}>Move down</button></form><form action={deleteProjectMedia}><input type="hidden" name="id" value={item.id} /><input type="hidden" name="project_id" value={projectId} /><ConfirmSubmitButton className="mini-action danger-text" message="Delete this image permanently?">Delete</ConfirmSubmitButton></form></div>
    </div>
  </article>)}</div>;
}
