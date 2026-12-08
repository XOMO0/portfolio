import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Image from "next/image";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { FloatingNav } from "@/components/floating-nav";
import { MarkdownContent } from "@/components/markdown-content";
import { VideoEmbed } from "@/components/video-embed";
import { requireAdmin } from "@/lib/auth";
import { mediaUrl } from "@/lib/content";
import { ArchitectureLazy } from "@/components/architecture-lazy";
import { ProjectWalkthrough } from "@/components/project-walkthrough";
import type { WalkthroughStep } from "@/lib/content";

export const metadata: Metadata = { title: "Project preview | Portfolio CMS" };

export default async function AdminProjectPreview({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase } = await requireAdmin();
  const [{ data: project }, { data: tech }, { data: media }, { data: architecture }, { data: walkthrough }] = await Promise.all([
    supabase.from("projects").select("*").eq("id", id).maybeSingle(),
    supabase.from("project_technologies").select("technology").eq("project_id", id).order("sort_order"),
    supabase.from("project_media").select("*").eq("project_id", id).order("sort_order"),
    supabase.from("project_architectures").select("nodes,edges,fallback_image_path").eq("project_id", id).maybeSingle(),
    supabase.from("project_walkthroughs").select("steps,is_enabled,animation_preset").eq("project_id", id).maybeSingle(),
  ]);
  if (!project) notFound();
  const cover = project.cover_path ? mediaUrl(project.cover_path) : null;
  const gallery = (media ?? []).map((item) => ({ ...item, url: mediaUrl(item.storage_path) }));
  const architectureDiagram = architecture ? { nodes: architecture.nodes, edges: architecture.edges, fallback_image_url: architecture.fallback_image_path ? mediaUrl(architecture.fallback_image_path) : null } : null;
  const steps = Array.isArray(walkthrough?.steps) ? (walkthrough.steps as WalkthroughStep[]).map((step) => ({ ...step, media_url: step.media_url && !step.media_url.startsWith("http") ? mediaUrl(step.media_url) : step.media_url })) : [];
  return <main><FloatingNav /><div className="preview-notice container"><p><strong>Private preview</strong> This project is still {project.status}. Only administrators can see this page.</p><Link href={`/admin/projects/${id}`}><ArrowLeft size={14} /> Back to editor</Link></div><article className="project-detail container"><header className="project-detail-header"><p className="eyebrow"><span className="eyebrow-line" />{project.category}</p><h1>{project.title}</h1><p className="project-detail-lede">{project.short_description}</p><div className="tag-row">{(tech ?? []).map((item) => <span key={item.technology}>{item.technology}</span>)}</div><div className="detail-links">{project.github_url ? <a href={project.github_url} target="_blank" rel="noreferrer">Repository <ArrowUpRight size={13} /></a> : null}{project.live_demo_url ? <a href={project.live_demo_url} target="_blank" rel="noreferrer">Live demo <ArrowUpRight size={13} /></a> : null}</div></header>{cover ? <div className="detail-cover"><Image src={cover} alt={`${project.title} cover`} width={1600} height={900} unoptimized /></div> : <div className="detail-cover detail-cover-empty"><span>{project.title}</span></div>}<div className="detail-content"><div className="detail-main"><PreviewSection title="Overview" text={project.overview} /><PreviewSection title="The problem" text={project.problem_statement} />{project.objectives?.length ? <PreviewList title="Objectives" items={project.objectives} /> : null}<PreviewSection title="The solution" text={project.solution} />{project.features?.length ? <PreviewList title="Key features" items={project.features} /> : null}<PreviewSection title="Architecture overview" text={project.architecture} /><PreviewSection title="Implementation" text={project.implementation_details} /><PreviewSection title="Challenges and learnings" text={project.challenges} /><PreviewSection title="Results" text={project.results} /></div><aside className="detail-sidebar"><p className="eyebrow"><span className="eyebrow-line" />Built with</p><div className="detail-tech">{(tech ?? []).map((item) => <span key={item.technology}>{item.technology}</span>)}</div></aside></div>{architectureDiagram ? <ArchitectureLazy diagram={architectureDiagram} title={project.title} /> : null}{walkthrough?.is_enabled && steps.length ? <ProjectWalkthrough title={project.title} steps={steps} animationPreset={walkthrough.animation_preset} /> : null}{gallery.length ? <section className="detail-gallery-section"><p className="eyebrow"><span className="eyebrow-line" />Screenshots</p><div className="detail-gallery">{gallery.map((item) => <figure key={item.id}><Image src={item.url} alt={item.alt_text || item.caption || project.title} width={1200} height={800} sizes="(max-width: 700px) 100vw, 50vw" unoptimized />{item.caption ? <figcaption>{item.caption}</figcaption> : null}</figure>)}</div></section> : null}{project.video_url && <section className="detail-video"><p className="eyebrow"><span className="eyebrow-line" />Project demonstration</p><VideoEmbed url={project.video_url} title={project.title} /></section>}</article></main>;
}

function PreviewSection({ title, text }: { title: string; text: string | null }) {
  return text ? <section className="detail-section"><p className="detail-section-label">{title}</p><MarkdownContent content={text} /></section> : null;
}

function PreviewList({ title, items }: { title: string; items: string[] }) {
  return <section className="detail-section"><p className="detail-section-label">{title}</p><ul>{items.map((item) => <li key={item}>{item}</li>)}</ul></section>;
}
