import type { Metadata } from "next";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Code2,
  Compass,
  ExternalLink,
  Layers,
  Play,
  Target,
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
import { getSiteContent } from "@/lib/content";
import { TechChip } from "@/lib/tech-icons";
import { getVideoEmbedUrl } from "@/lib/video";

type Props = { params: Promise<{ slug: string }> };

export const revalidate = 3600;

export async function generateStaticParams() {
  const { projects } = await getSiteContent();
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = (await getSiteContent()).projects.find((item) => item.slug === slug);
  return project
    ? {
        title: project.title,
        description: project.short_description,
        openGraph: {
          title: project.title,
          description: project.short_description,
          images: project.cover_url ? [project.cover_url] : undefined,
        },
      }
    : { title: "Project not found" };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const { projects, profile, socialLinks } = await getSiteContent();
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
                {project.featured ? "Featured Case Study" : "Published"}
              </Badge>
            </div>
            <h1>{project.title}</h1>
            <p className="project-detail-lede">{project.short_description}</p>
            <div className="tag-row">
              {project.technologies.map((technology) => (
                <TechChip key={technology} name={technology} />
              ))}
            </div>
            <div className="detail-links">
              {project.github_url ? (
                <a href={project.github_url} target="_blank" rel="noopener noreferrer" className="ui-btn ui-btn-secondary ui-btn-sm">
                  <Code2 size={15} strokeWidth={1.5} aria-hidden="true" />
                  <span>Repository</span>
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

          {project.cover_url ? (
            <div className="detail-cover">
              <Image
                src={project.cover_url}
                alt={project.media[0]?.alt_text || `${project.title} cover`}
                width={1600}
                height={900}
                sizes="(max-width: 1120px) 100vw, 1120px"
                priority
              />
            </div>
          ) : (
            <div className="detail-cover detail-cover-empty">
              <span>{project.title}</span>
            </div>
          )}

          <div className="detail-content">
            <div className="detail-main">
              <DetailSection title="Overview" value={project.overview} />

              <DetailSection
                title="Problem"
                icon={<Target size={15} strokeWidth={1.5} />}
                value={project.problem_statement}
              >
                {!project.problem_statement && project.objectives.length ? (
                  <ul>
                    {project.objectives.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                ) : null}
              </DetailSection>

              {project.problem_statement && project.objectives.length ? (
                <DetailSection title="Objectives">
                  <ul>
                    {project.objectives.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </DetailSection>
              ) : null}

              <DetailSection
                title="Approach"
                icon={<Compass size={15} strokeWidth={1.5} />}
                value={project.solution}
              />

              {project.features.length ? (
                <DetailSection title="Key features">
                  <ul className="feature-list">
                    {project.features.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </DetailSection>
              ) : null}

              <DetailSection
                title="Architecture"
                icon={<Layers size={15} strokeWidth={1.5} />}
                value={project.architecture}
              />
              <DetailSection title="Implementation details" value={project.implementation_details} />
              <DetailSection title="Challenges and learnings" value={project.challenges} />

              <DetailSection
                title="Result"
                icon={<CheckCircle2 size={15} strokeWidth={1.5} />}
                value={project.results}
              />
            </div>

            <aside className="detail-sidebar">
              <Card className="detail-sidebar-card" glow={false}>
                <p className="eyebrow">
                  <span className="eyebrow-line" aria-hidden="true" />
                  <span>Case Study Specs</span>
                </p>
                <div className="detail-spec-list">
                  <div>
                    <span>Category</span>
                    <strong>{project.category}</strong>
                  </div>
                  <div>
                    <span>Role</span>
                    <strong>Design &amp; Engineering</strong>
                  </div>
                </div>
                <p className="eyebrow detail-sidebar-tech-label">Built with</p>
                <div className="detail-tech">
                  {project.technologies.map((technology) => (
                    <TechChip key={technology} name={technology} />
                  ))}
                </div>
                <p className="detail-sidebar-note">Only verified project details are shown here.</p>
              </Card>
            </aside>
          </div>

          {project.architecture_diagram &&
          (project.architecture_diagram.nodes.length || project.architecture_diagram.fallback_image_url) ? (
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
      <SiteFooter name={profile.name} email={profile.email} socialLinks={socialLinks} />
    </div>
  );
}

function DetailSection({
  title,
  value,
  icon,
  children,
}: {
  title: string;
  value?: string | null;
  icon?: ReactNode;
  children?: ReactNode;
}) {
  if (!value && !children) return null;
  return (
    <Reveal className="detail-section">
      <div className="detail-section-head">
        {icon ? <IconBadge icon={Layers} size={14} tone="accent" /> : null}
        <h2 className="detail-section-label">{title}</h2>
      </div>
      {value ? <MarkdownContent content={value} /> : null}
      {children}
    </Reveal>
  );
}
