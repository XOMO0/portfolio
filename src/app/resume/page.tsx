import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { FloatingNav } from "@/components/floating-nav";
import { ResumeActions } from "@/components/resume-actions";
import { getSiteContent } from "@/lib/content";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "Resume",
  description: "Printable and downloadable resume of Monish Tembhurne.",
};

export default function ResumePage() {
  const content = getSiteContent();
  const visible = new Set(content.resume.visible_sections);
  const sectionOrder = content.resume.section_order;

  const sections: Record<string, ReactNode> = {
    experience: content.experience.length ? (
      <section className="resume-section">
        <h2>Experience</h2>
        {content.experience.map((item) => (
          <article className="resume-entry" key={item.id}>
            <header>
              <div>
                <h3>{item.role}</h3>
                <p>
                  {item.company}
                  {item.location ? `, ${item.location}` : ""}
                  {item.type ? ` · ${item.type}` : ""}
                </p>
              </div>
              <time>{[item.start.slice(0, 7), item.end?.slice(0, 7) ?? "Present"].join(" — ")}</time>
            </header>
            {item.bullets.length ? (
              <ul>
                {item.bullets.map((text) => (
                  <li key={text}>{text}</li>
                ))}
              </ul>
            ) : item.description ? (
              <p>{item.description}</p>
            ) : null}
          </article>
        ))}
      </section>
    ) : null,
    education: content.education.length ? (
      <section className="resume-section">
        <h2>Education</h2>
        {content.education.map((item) => (
          <article className="resume-entry" key={item.id}>
            <header>
              <div>
                <h3>
                  {item.degree}
                  {item.specialization ? `, ${item.specialization}` : ""}
                </h3>
                <p>{item.institution}</p>
              </div>
              <time>{item.endYear ?? ""}</time>
            </header>
            {item.highlights ? <p>{item.highlights}</p> : null}
            {item.grade ? <p>Grade: {item.grade}</p> : null}
          </article>
        ))}
      </section>
    ) : null,
    skills: content.skillCategories.length ? (
      <section className="resume-section">
        <h2>Skills</h2>
        {content.skillCategories.map((group) => (
          <p className="resume-skill-row" key={group.category}>
            <strong>{group.category}</strong>
            <span>{group.items.join(" · ")}</span>
          </p>
        ))}
      </section>
    ) : null,
    projects: content.projects.length ? (
      <section className="resume-section">
        <h2>Selected Projects</h2>
        {content.projects.map((item) => (
          <article className="resume-entry" key={item.id}>
            <header>
              <div>
                <h3>
                  <Link href={`/projects/${item.slug}`}>{item.title}</Link>
                </h3>
                <p>{item.category}</p>
              </div>
              {item.timeline ? <time>{item.timeline}</time> : null}
            </header>
            <p>{item.outcome}</p>
            {item.technologies.length ? (
              <p>
                <strong>Technologies:</strong> {item.technologies.join(" · ")}
              </p>
            ) : null}
          </article>
        ))}
      </section>
    ) : null,
    certifications: content.certifications.length ? (
      <section className="resume-section">
        <h2>Certifications</h2>
        {content.certifications.map((item) => (
          <article className="resume-entry" key={item.id}>
            <header>
              <div>
                <h3>{item.title}</h3>
                <p>{item.issuer}</p>
              </div>
              <time>{item.year}</time>
            </header>
          </article>
        ))}
      </section>
    ) : null,
  };

  const downloadUrl = content.resume.resumePdf ?? undefined;

  return (
    <main id="main-content" className="resume-page">
      <FloatingNav />
      <div className="resume-top container">
        <div>
          <p className="eyebrow">
            <span className="eyebrow-line" aria-hidden="true" />
            PROFESSIONAL PROFILE
          </p>
          <h1>Resume</h1>
          <p>Generated from verified files in /content. Print or save as PDF cleanly on 1–2 pages.</p>
        </div>
        <ResumeActions downloadUrl={downloadUrl} />
      </div>
      <article className="resume-document" id="resume-document">
        <header className="resume-header">
          <h1>{content.profile.name}</h1>
          <p className="resume-headline">{content.resume.headline}</p>
          <p className="resume-contact-line">
            {[content.profile.location, content.profile.email, content.profile.phone].filter(Boolean).join(" · ")}
          </p>
          <nav aria-label="Professional links">
            {content.socialLinks.map((link) => (
              <a href={link.url} key={link.id} target="_blank" rel="noopener noreferrer">
                {link.label}
                <ArrowUpRight size={11} strokeWidth={1.5} aria-hidden="true" />
              </a>
            ))}
          </nav>
        </header>
        {content.resume.summary ? (
          <section className="resume-section resume-summary">
            <h2>Profile</h2>
            <p>{content.resume.summary}</p>
          </section>
        ) : null}
        <div className="resume-sections">
          {sectionOrder
            .filter((key) => visible.has(key))
            .map((key) => (
              <div key={key}>{sections[key] ?? null}</div>
            ))}
        </div>
        <footer className="resume-footer">
          <Link href="/">Portfolio</Link>
          <span>Generated from verified file-based portfolio content</span>
        </footer>
      </article>
      <div className="resume-bottom-actions">
        <ResumeActions downloadUrl={downloadUrl} />
      </div>
    </main>
  );
}
