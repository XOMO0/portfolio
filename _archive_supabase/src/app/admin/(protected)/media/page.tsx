import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { requireAdmin } from "@/lib/auth";
import { mediaUrl } from "@/lib/content";

export const metadata: Metadata = { title: "Media library | Portfolio CMS" };

export default async function AdminMedia() {
  const { supabase } = await requireAdmin();
  const { data: items } = await supabase.from("project_media").select("id,project_id,storage_path,caption,alt_text,created_at,projects(title)").order("created_at", { ascending: false });
  return <div className="admin-page"><header className="admin-page-head"><div><p className="eyebrow"><span className="eyebrow-line" />PROJECT ASSETS</p><h1>Media library</h1><p>Project images are managed from their project editor so captions, ordering and cover image stay in sync.</p></div></header>{items?.length ? <div className="admin-library-grid">{items.map((item) => { const related = item.projects as unknown as { title: string } | null; return <Link className="admin-library-card" href={`/admin/projects/${item.project_id}`} key={item.id}><Image src={mediaUrl(item.storage_path)} alt={item.alt_text || item.caption || "Project image"} width={800} height={500} sizes="(max-width: 700px) 100vw, 33vw" unoptimized /><div><strong>{related?.title ?? "Project"}</strong><span>{item.caption || item.alt_text || "No caption"}</span><small>Open project media</small></div></Link>; })}</div> : <section className="admin-panel"><p className="admin-empty">No project images have been uploaded. Open a project editor to add images and demonstrations.</p></section>}</div>;
}
