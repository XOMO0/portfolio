import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Image from "next/image";
import { ArrowLeft, ArrowUpRight, Code2, ExternalLink } from "lucide-react";
import { FloatingNav } from "@/components/floating-nav";
import { MarkdownContent } from "@/components/markdown-content";
import { ProjectGallery } from "@/components/project-gallery";
import { VideoEmbed } from "@/components/video-embed";
import { requireAdmin } from "@/lib/auth";
import { mediaUrl } from "@/lib/content";
import { ArchitectureLazy } from "@/components/architecture-lazy";
import { ProjectWalkthrough } from "@/components/project-walkthrough";
import { TechChip } from "@/lib/tech-icons";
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
  const architectureDiagram = architecture
    ? {
        nodes: architecture.nodes,
        edges: architecture.edges,
        fallback_image_url: architecture.fallback_image_path ? mediaUrl(architecture.fallback_image_path) : null,
      }
    : null;
  const steps = Array.isArray(walkthrough?.steps)
    ? (walkthrough.steps as WalkthroughStep[]).map((step) => ({
        ...step,
        media_url: step.media_url && !step.media_url.startsWith("http") ? mediaUrl(step.media_url) : step.media_url,
      }))
    : [];

  return (
    <div className="site-shell">
      <FloatingNav />
      <main id="main-content">
        <div className="preview-notice container">
          <p>
            <strong>Private preview</strong> This project is still {project.status}. Only administrators can see this
            page.
          </p>
          <Link href={`/admin/projects/${id}`}>
            <ArrowLeft size={14} strokeWidth={1.5} aria-hidden="true" /> Back to editor
          </Link>
        </div>
        <article className="project-detail container">
          <header className="project-detail-header">
            <p className="eyebrow">
              <span className="eyebrow-line" aria-hidden="true" />
              {project.category}
            </p>
            <h1>{project.title}</h1>
            <p className="project-detail-lede">{project.short_description}</p>
            <div className="tag-row">
              {(tech ?? []).map((item) => (
                <TechChip key={item.technology} name={item.technology} />
              ))}
            </div>
            <div className="detail-links">
              {project.github_url ? (
                <a href={project.github_url} target="_blank" rel="noopener noreferrer" className="ui-btn ui-btn-secondary ui-btn-sm">
                  <Code2 size={15} strokeWidth={1.5} aria-hidden="true" /> Repository <ArrowUpRight size={13} />
                </a>
              ) : null}
              {project.live_demo_url ? (
                <a href={project.live_demo_url} target="_blank" rel="noopener noreferrer" className="ui-btn ui-btn-primary ui-btn-sm">
                  <ExternalLink size={15} strokeWidth={1.5} aria-hidden="true" /> Live demo <ArrowUpRight size={13} />
                </a>
              ) : null}
            </div>
          </header>
          {cover ? (
            <div className="detail-cover">
              <Image src={cover} alt={`${project.title} cover`} width={1600} height={900} unoptimized />
            </div>
          ) : (
            <div className="detail-cover detail-cover-empty">
              <span>{project.title}</span>
            </div>
          )}
          <div className="detail-content">
            <div className="detail-main">
              <PreviewSection title="Overview" text={project.overview} />
              <PreviewSection title="Problem" text={project.problem_statement} />
              {project.objectives?.length ? <PreviewList title="Objectives" items={project.objectives} /> : null}
              <PreviewSection title="Approach" text={project.solution} />
              {project.features?.length ? <PreviewList title="Key features" items={project.features} /> : null}
              <PreviewSection title="Architecture" text={project.architecture} />
              <PreviewSection title="Implementation details" text={project.implementation_details} />
              <PreviewSection title="Challenges and learnings" text={project.challenges} />
              <PreviewSection title="Result" text={project.results} />
            </div>
            <aside className="detail-sidebar">
              <p className="eyebrow">
                <span className="eyebrow-line" aria-hidden="true" />
                Built with
              </p>
              <div className="detail-tech">
                {(tech ?? []).map((item) => (
                  <TechChip key={item.technology} name={item.technology} />
                ))}
              </div>
            </aside>
          </div>
          {architectureDiagram ? <ArchitectureLazy diagram={architectureDiagram} title={project.title} /> : null}
          {walkthrough?.is_enabled && steps.length ? (
            <ProjectWalkthrough title={project.title} steps={steps} animationPreset={walkthrough.animation_preset} />
          ) : null}
          {gallery.length ? (
            <section className="detail-gallery-section">
              <p className="eyebrow">
                <span className="eyebrow-line" aria-hidden="true" />
                Screenshots
              </p>
              <ProjectGallery images={gallery} projectTitle={project.title} unoptimized />
            </section>
          ) : null}
          {project.video_url ? (
            <section className="detail-video">
              <p className="eyebrow">
                <span className="eyebrow-line" aria-hidden="true" />
                Project demonstration
              </p>
              <VideoEmbed url={project.video_url} title={project.title} />
            </section>
          ) : null}
        </article>
      </main>
    </div>
  );
}

function PreviewSection({ title, text }: { title: string; text: string | null }) {
  return text ? (
    <section className="detail-section">
      <h2 className="detail-section-label">{title}</h2>
      <MarkdownContent content={text} />
    </section>
  ) : null;
}

function PreviewList({ title, items }: { title: string; items: string[] }) {
  return (
    <section className="detail-section">
      <h2 className="detail-section-label">{title}</h2>
      <ul>
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  );
}
