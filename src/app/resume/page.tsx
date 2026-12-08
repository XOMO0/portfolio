import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import { FloatingNav } from "@/components/floating-nav";
import { MarkdownContent } from "@/components/markdown-content";
import { ResumeActions } from "@/components/resume-actions";
import { getAdmin } from "@/lib/auth";
import { getSiteContent } from "@/lib/content";
import { createServerSupabase } from "@/lib/supabase/server";
import { notFound } from "next/navigation";

export const metadata: Metadata = { title: "Resume | Monish Tembhurne", description: "Professional resume of Monish Tembhurne." };

export default async function ResumePage({ searchParams }: { searchParams: Promise<{ download?: string; draft?: string }> }) {
  const [loadedContent, query] = await Promise.all([getSiteContent(), searchParams]);
  let content = loadedContent;
  let draftId = "";
  if (query.draft) {
    if (!(await getAdmin())) notFound();
    const supabase = await createServerSupabase();
    if (!supabase) notFound();
    const { data: draft } = await supabase.from("resume_versions").select("id,headline,summary,section_order,visible_sections,custom_sections,download_source,resume_file_path").eq("id", query.draft).eq("is_published", false).maybeSingle();
    if (!draft) notFound();
    draftId = draft.id;
    content = {
      ...loadedContent,
      resume: {
        headline: draft.headline,
        summary: draft.summary,
        section_order: draft.section_order,
        visible_sections: draft.visible_sections,
        custom_sections: Array.isArray(draft.custom_sections) ? draft.custom_sections : [],
        download_source: draft.download_source === "uploaded" && draft.resume_file_path ? "uploaded" : "generated",
      },
    };
  }

  const visible = new Set(content.resume.visible_sections);
  const sectionOrder = content.resume.section_order;
  const skills = Object.entries(content.skills.reduce<Record<string, string[]>>((groups, skill) => {
    (groups[skill.category] ??= []).push(skill.name);
    return groups;
  }, {}));
  const sections: Record<string, ReactNode> = {
    experience: content.experience.length ? <section className="resume-section"><h2>Experience</h2>{content.experience.map((item) => <article className="resume-entry" key={item.id}><header><div><h3>{item.position}</h3><p>{item.company}{item.employment_type ? ` · ${item.employment_type}` : ""}</p></div><time>{[item.start_date?.slice(0, 7), item.end_date?.slice(0, 7)].filter(Boolean).join(" — ")}</time></header>{item.description ? <p>{item.description}</p> : null}{item.responsibilities.length || item.achievements?.length ? <ul>{[...item.responsibilities, ...(item.achievements ?? [])].map((text) => <li key={text}>{text}</li>)}</ul> : null}</article>)}</section> : null,
    education: content.education.length ? <section className="resume-section"><h2>Education</h2>{content.education.map((item) => <article className="resume-entry" key={item.id}><header><div><h3>{item.degree}{item.specialization ? `, ${item.specialization}` : ""}</h3><p>{item.institution}</p></div><time>{item.passing_year ?? ""}</time></header>{item.description ? <p>{item.description}</p> : null}{item.grade ? <p>Grade: {item.grade}</p> : null}</article>)}</section> : null,
    skills: skills.length ? <section className="resume-section"><h2>Skills</h2>{skills.map(([category, names]) => <p className="resume-skill-row" key={category}><strong>{category}</strong><span>{names.join(" · ")}</span></p>)}</section> : null,
    projects: content.projects.length ? <section className="resume-section"><h2>Selected Projects</h2>{content.projects.map((item) => <article className="resume-entry" key={item.id}><header><div><h3><Link href={`/projects/${item.slug}`}>{item.title}</Link></h3><p>{item.category}</p></div></header><p>{item.short_description}</p>{item.technologies.length ? <p><strong>Technologies:</strong> {item.technologies.join(" · ")}</p> : null}</article>)}</section> : null,
    certifications: content.certifications.length ? <section className="resume-section"><h2>Certifications</h2>{content.certifications.map((item) => <article className="resume-entry" key={item.id}><header><div><h3>{item.name}</h3><p>{item.issuer}</p></div><time>{item.issue_date?.slice(0, 7)}</time></header></article>)}</section> : null,
  };
  const uploaded = content.resume.download_source === "uploaded";
  const downloadUrl = uploaded ? `/resume/download${draftId ? `?preview=1&id=${draftId}` : ""}` : undefined;
  const customSections = content.resume.custom_sections.filter((item) => item.visible).sort((a, b) => a.sort_order - b.sort_order);

  return <main className="resume-page">
    <FloatingNav />
    {draftId ? <p className="resume-draft-banner container">Administrator preview: unpublished resume draft</p> : null}
    <div className="resume-top container"><div><p className="eyebrow"><span className="eyebrow-line" />PROFESSIONAL PROFILE</p><h1>Resume</h1><p>Verified experience and skills, maintained from the portfolio content.</p></div><ResumeActions downloadUrl={downloadUrl} autoPrint={query.download === "1" && !uploaded} /></div>
    <article className="resume-document" id="resume-document">
      <header className="resume-header"><h1>{content.profile.name}</h1><p className="resume-headline">{content.resume.headline || content.profile.headline}</p><p className="resume-contact-line">{[content.profile.location, content.profile.email].filter(Boolean).join(" · ")}</p><nav aria-label="Professional links">{content.socialLinks.map((link) => <a href={link.url} key={link.id} target="_blank" rel="noreferrer">{link.label}<ArrowUpRight size={11} /></a>)}{content.profile.github ? <a href={content.profile.github} target="_blank" rel="noreferrer">GitHub<ArrowUpRight size={11} /></a> : null}</nav></header>
      {content.resume.summary ? <section className="resume-section resume-summary"><h2>Profile</h2><p>{content.resume.summary}</p></section> : null}
      <div className="resume-sections">{sectionOrder.filter((key) => visible.has(key)).map((key) => <div key={key}>{sections[key] ?? null}</div>)}{customSections.map((item) => <section className="resume-section" key={item.id}><h2>{item.title}</h2><MarkdownContent content={item.content} /></section>)}</div>
      <footer className="resume-footer"><Link href="/">monishtembhurne.dev</Link><span>Updated from the published portfolio content</span></footer>
    </article>
    <div className="resume-bottom-actions"><ResumeActions downloadUrl={downloadUrl} autoPrint={false} /></div>
  </main>;
}
