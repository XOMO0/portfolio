import type { Metadata } from "next";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  Code2,
  Compass,
  ExternalLink,
  Layers,
  ListChecks,
  Play,
  Target,
  UserCheck,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { ArchitectureLazy } from "@/components/architecture-lazy";
import { FloatingNav } from "@/components/floating-nav";
import { MarkdownContent } from "@/components/markdown-content";
import { ProjectGallery } from "@/components/project-gallery";
import { ProjectWalkthrough } from "@/components/project-walkthrough";
import { Reveal } from "@/components/reveal";
import { SiteFooter } from "@/components/site-footer";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { IconBadge } from "@/components/ui/icon-badge";
import { VideoEmbed } from "@/components/video-embed";
import { getProfile, getProject, getProjects } from "@/lib/content";
import { TechChip } from "@/lib/tech-icons";
import { getVideoEmbedUrl } from "@/lib/video";

type Props = { params: Promise<{ slug: string }> };

export const dynamic = "force-static";

export async function generateStaticParams() {
  return getProjects().map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  return project
    ? {
        title: project.title,
        description: project.outcome,
        openGraph: {
          title: project.title,
          description: project.outcome,
          images: project.cover ? [project.cover.src] : undefined,
        },
      }
    : { title: "Project not found" };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const projects = getProjects();
  const profile = getProfile();
  const currentIndex = projects.findIndex((item) => item.slug === slug);
  if (currentIndex === -1) notFound();

  const project = projects[currentIndex];
  const prevProject = currentIndex > 0 ? projects[currentIndex - 1] : null;
  const nextProject = currentIndex < projects.length - 1 ? projects[currentIndex + 1] : null;
  const videoUrl = getVideoEmbedUrl(project.video_url);

  return (
    <div className="site-shell">
      <FloatingNav />
      <main id="main-content">
        <article className="project-detail container">
          <Link className="back-link" href="/projects">
            <ArrowLeft size={15} strokeWidth={1.5} aria-hidden="true" />
            <span>All projects</span>
          </Link>

          <header className="project-detail-header">
            <div className="project-header-badges">
              <Badge variant="outline">{project.category}</Badge>
              <Badge variant={project.featured ? "accent" : "success"}>
                {project.featured ? "Featured" : "Published"}
              </Badge>
              {project.timeline ? (
                <Badge variant="default">
                  <Calendar size={11} strokeWidth={1.5} aria-hidden="true" />
                  <span>{project.timeline}</span>
                </Badge>
              ) : null}
            </div>
            <h1>{project.title}</h1>
            <p className="project-detail-lede">{project.outcome}</p>
            <div className="tag-row">
              {project.technologies.map((technology) => (
                <TechChip key={technology} name={technology} />
              ))}
            </div>
            <div className="detail-links">
              {project.github_url ? (
                <a href={project.github_url} target="_blank" rel="noopener noreferrer" className="ui-btn ui-btn-secondary ui-btn-sm">
                  <Code2 size={15} strokeWidth={1.5} aria-hidden="true" />
                  <span>Source</span>
                  <ArrowUpRight size={13} strokeWidth={1.5} aria-hidden="true" />
                </a>
              ) : null}
              {project.live_demo_url ? (
                <a href={project.live_demo_url} target="_blank" rel="noopener noreferrer" className="ui-btn ui-btn-primary ui-btn-sm">
                  <ExternalLink size={15} strokeWidth={1.5} aria-hidden="true" />
                  <span>Live demo</span>
                  <ArrowUpRight size={13} strokeWidth={1.5} aria-hidden="true" />
                </a>
              ) : null}
              {videoUrl ? (
                <a href="#project-video" className="ui-btn ui-btn-ghost ui-btn-sm">
                  <Play size={15} strokeWidth={1.5} aria-hidden="true" />
                  <span>Watch demo</span>
                </a>
              ) : null}
            </div>
          </header>

          {project.cover ? (
            <div className="detail-cover">
              <Image
                src={project.cover.src}
                alt={project.cover.alt}
                width={project.cover.width}
                height={project.cover.height}
                sizes="(max-width: 1140px) 100vw, 1140px"
                priority
              />
            </div>
          ) : null}

          <div className="detail-content">
            <div className="detail-main">
              <DetailSection title="Overview" icon={<Compass size={14} strokeWidth={1.5} />} value={project.sections.overview} />
              <DetailSection title="My role" icon={<UserCheck size={14} strokeWidth={1.5} />} value={project.role} />
              <DetailSection title="Problem" icon={<Target size={14} strokeWidth={1.5} />} value={project.sections.problem} />
              <DetailSection title="What I built" icon={<ListChecks size={14} strokeWidth={1.5} />} value={project.sections.whatIBuilt} />
              <DetailSection title="Architecture" icon={<Layers size={14} strokeWidth={1.5} />} value={project.sections.architecture} />
              <DetailSection title="Result" icon={<CheckCircle2 size={14} strokeWidth={1.5} />} value={project.sections.result} />
            </div>

            <aside className="detail-sidebar">
              <Card className="detail-sidebar-card" glow={false}>
                <p className="eyebrow">
                  <span className="eyebrow-line" aria-hidden="true" />
                  <span>Tech stack</span>
                </p>
                <div className="detail-tech">
                  {project.technologies.map((technology) => (
                    <TechChip key={technology} name={technology} />
                  ))}
                </div>
                {project.timeline ? (
                  <p className="detail-sidebar-note">
                    <strong>Timeline:</strong> {project.timeline}
                  </p>
                ) : null}
              </Card>
            </aside>
          </div>

          {project.architecture_diagram &&
          (project.architecture_diagram.nodes.length || project.architecture_diagram.fallback_image) ? (
            <ArchitectureLazy diagram={project.architecture_diagram} title={project.title} />
          ) : null}

          {project.walkthrough?.steps.length ? (
            <ProjectWalkthrough
              title={project.title}
              steps={project.walkthrough.steps}
              animationPreset={project.walkthrough.animation_preset}
            />
          ) : null}

          {project.media.length ? (
            <Reveal className="detail-gallery-section">
              <p className="eyebrow">
                <span className="eyebrow-line" aria-hidden="true" />
                <span>Screenshots</span>
              </p>
              <ProjectGallery images={project.media} projectTitle={project.title} />
            </Reveal>
          ) : null}

          {videoUrl ? (
            <section className="detail-video" id="project-video">
              <p className="eyebrow">
                <span className="eyebrow-line" aria-hidden="true" />
                <Play size={13} strokeWidth={1.5} aria-hidden="true" />
                <span>Project demonstration</span>
              </p>
              <VideoEmbed url={project.video_url} title={project.title} />
            </section>
          ) : null}

          {prevProject || nextProject ? (
            <nav className="case-study-pager" aria-label="Adjacent projects">
              {prevProject ? (
                <Link href={`/projects/${prevProject.slug}`} className="case-study-pager-link">
                  <span>
                    <ArrowLeft size={14} strokeWidth={1.5} aria-hidden="true" /> Previous project
                  </span>
                  <strong>{prevProject.title}</strong>
                </Link>
              ) : (
                <div />
              )}
              {nextProject ? (
                <Link href={`/projects/${nextProject.slug}`} className="case-study-pager-link case-study-pager-next">
                  <span>
                    Next project <ArrowRight size={14} strokeWidth={1.5} aria-hidden="true" />
                  </span>
                  <strong>{nextProject.title}</strong>
                </Link>
              ) : (
                <div />
              )}
            </nav>
          ) : null}
        </article>
      </main>
      <SiteFooter name={profile.name} email={profile.email} socialLinks={profile.socialLinks} />
    </div>
  );
}

function DetailSection({
  title,
  value,
  icon,
}: {
  title: string;
  value?: string | null;
  icon?: ReactNode;
}) {
  if (!value) return null;
  return (
    <Reveal className="detail-section">
      <div className="detail-section-head">
        {icon ? <IconBadge icon={Layers} size={14} tone="accent" /> : null}
        <h2 className="detail-section-label">{title}</h2>
      </div>
      <MarkdownContent content={value} />
    </Reveal>
  );
}
