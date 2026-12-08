import type { Metadata } from "next";
import { ArrowLeft, ArrowUpRight, Code2 } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { FloatingNav } from "@/components/floating-nav";
import { Reveal } from "@/components/reveal";
import { MarkdownContent } from "@/components/markdown-content";
import { VideoEmbed } from "@/components/video-embed";
import { getSiteContent } from "@/lib/content";
import { getVideoEmbedUrl } from "@/lib/video";
import { ArchitectureLazy } from "@/components/architecture-lazy";
import { ProjectWalkthrough } from "@/components/project-walkthrough";

type Props = { params: Promise<{ slug: string }> };

export const revalidate = 3600;

export async function generateStaticParams() {
  const { projects } = await getSiteContent();
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = (await getSiteContent()).projects.find((item) => item.slug === slug);
  return project ? { title: `${project.title} | Monish Tembhurne`, description: project.short_description, openGraph: { title: project.title, description: project.short_description, images: project.cover_url ? [project.cover_url] : undefined } } : { title: "Project not found" };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const { projects } = await getSiteContent();
  const project = projects.find((item) => item.slug === slug);
  if (!project) notFound();
  const related = projects.filter((item) => item.id !== project.id).slice(0, 2);
  return (
    <main><FloatingNav />
      <article className="project-detail container">
        <Link className="back-link" href="/projects"><ArrowLeft size={15} /> All projects</Link>
        <header className="project-detail-header">
          <p className="eyebrow"><span className="eyebrow-line" />{project.category}</p>
          <h1>{project.title}</h1>
          <p className="project-detail-lede">{project.short_description}</p>
          <div className="tag-row">{project.technologies.map((technology) => <span key={technology}>{technology}</span>)}</div>
          <div className="detail-links">{project.github_url ? <a href={project.github_url} target="_blank" rel="noreferrer"><Code2 size={15} /> Repository <ArrowUpRight size={13} /></a> : null}{project.live_demo_url ? <a href={project.live_demo_url} target="_blank" rel="noreferrer">Live demo <ArrowUpRight size={13} /></a> : null}</div>
        </header>
        {project.cover_url ? <div className="detail-cover"><Image src={project.cover_url} alt={`${project.title} cover`} width={1600} height={900} sizes="100vw" unoptimized /></div> : <div className="detail-cover detail-cover-empty"><span>{project.title}</span></div>}
        <div className="detail-content">
          <div className="detail-main">
            <DetailSection title="Overview" value={project.overview} />
            <DetailSection title="The problem" value={project.problem_statement} />
            {project.objectives.length ? <DetailSection title="Objectives"><ul>{project.objectives.map((item) => <li key={item}>{item}</li>)}</ul></DetailSection> : null}
            <DetailSection title="The solution" value={project.solution} />
            {project.features.length ? <DetailSection title="Key features"><ul className="feature-list">{project.features.map((item) => <li key={item}>{item}</li>)}</ul></DetailSection> : null}
            <DetailSection title="Architecture overview" value={project.architecture} />
            <DetailSection title="Implementation" value={project.implementation_details} />
            <DetailSection title="Challenges and learnings" value={project.challenges} />
            <DetailSection title="Results" value={project.results} />
          </div>
          <aside className="detail-sidebar"><p className="eyebrow"><span className="eyebrow-line" />Built with</p><div className="detail-tech">{project.technologies.map((technology) => <span key={technology}>{technology}</span>)}</div><p className="detail-sidebar-note">Only verified project details are shown here.</p></aside>
        </div>
        {project.architecture_diagram && (project.architecture_diagram.nodes.length || project.architecture_diagram.fallback_image_url) ? <ArchitectureLazy diagram={project.architecture_diagram} title={project.title} /> : null}
        {project.walkthrough?.steps.length ? <ProjectWalkthrough title={project.title} steps={project.walkthrough.steps} animationPreset={project.walkthrough.animation_preset} /> : null}
        {project.media.length ? <Reveal className="detail-gallery-section"><p className="eyebrow"><span className="eyebrow-line" />Screenshots</p><div className="detail-gallery">{project.media.map((image) => <figure key={image.id}><Image src={image.url} alt={image.alt_text || image.caption || project.title} width={1200} height={800} sizes="(max-width: 700px) 100vw, 50vw" unoptimized />{image.caption ? <figcaption>{image.caption}</figcaption> : null}</figure>)}</div></Reveal> : null}
        {getVideo(project.video_url, project.title)}
        {related.length ? <section className="related-projects"><p className="eyebrow"><span className="eyebrow-line" />More projects</p><div>{related.map((item) => <Link key={item.id} href={`/projects/${item.slug}`}>{item.title}<ArrowUpRight size={15} /></Link>)}</div></section> : null}
      </article>
    </main>
  );
}

function DetailSection({ title, value, children }: { title: string; value?: string | null; children?: ReactNode }) {
  if (!value && !children) return null;
  return <Reveal className="detail-section"><p className="detail-section-label">{title}</p>{value ? <MarkdownContent content={value} /> : children}</Reveal>;
}

function getVideo(url: string | null, title: string) {
  if (!getVideoEmbedUrl(url)) return null;
  return <section className="detail-video"><p className="eyebrow"><span className="eyebrow-line" />Project demonstration</p><VideoEmbed url={url} title={title} /></section>;
}
