import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProjectForm } from "@/components/project-form";
import { ProjectMediaList } from "@/components/project-media-list";
import { ProjectMediaUpload } from "@/components/project-media-manager";
import { requireAdmin } from "@/lib/auth";
import { mediaUrl } from "@/lib/content";

export const metadata: Metadata = { title: "Edit project | Portfolio CMS" };

export default async function EditProjectPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string; error?: string }> }) {
  const { id } = await params;
  const { supabase } = await requireAdmin();
  const [{ data: project }, { data: technologies }, { data: media }, { data: architecture }, { data: walkthrough }, notice] = await Promise.all([
    supabase.from("projects").select("*").eq("id", id).maybeSingle(),
    supabase.from("project_technologies").select("technology,sort_order").eq("project_id", id).order("sort_order"),
    supabase.from("project_media").select("*").eq("project_id", id).order("sort_order"),
    supabase.from("project_architectures").select("nodes,edges,fallback_image_path").eq("project_id", id).maybeSingle(),
    supabase.from("project_walkthroughs").select("steps,is_enabled,animation_preset").eq("project_id", id).maybeSingle(),
    searchParams,
  ]);
  if (!project) notFound();
  const mediaWithUrls = (media ?? []).map((image) => ({ ...image, url: mediaUrl(image.storage_path) }));
  const editableDiagram = architecture ? { nodes: architecture.nodes, edges: architecture.edges, fallback_image_url: architecture.fallback_image_path ? mediaUrl(architecture.fallback_image_path) : null } : null;
  const editorError = notice.error === "features" ? "Check diagram connections and walkthrough fields. Images must belong to this project's media library." : undefined;
  const editableWalkthrough = walkthrough ? { steps: walkthrough.steps, is_enabled: walkthrough.is_enabled, animation_preset: walkthrough.animation_preset } : null;
  return <div className="admin-page"><header className="admin-page-head"><div><p className="eyebrow"><span className="eyebrow-line" />PROJECT EDITOR</p><h1>Edit project</h1><p>{project.title} · {project.status === "published" ? "Published" : "Draft"}</p></div></header>{notice.saved ? <p className="form-feedback success">Project saved.</p> : null}<ProjectForm error={editorError} project={{ ...project, technologies: (technologies ?? []).map((row) => row.technology), architecture_diagram: editableDiagram, walkthrough: editableWalkthrough, project_media: media ?? [] }} /><section className="admin-panel admin-media-panel"><div className="admin-panel-heading"><div><p className="eyebrow"><span className="eyebrow-line" />MEDIA LIBRARY</p><h2>Project images</h2><p>Upload screenshots, add captions and alt text, reorder the gallery, or choose the cover.</p></div></div><ProjectMediaUpload projectId={id} /><ProjectMediaList projectId={id} items={mediaWithUrls} coverPath={project.cover_path} /></section></div>;
}
