import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BriefcaseBusiness,
  Code2,
  FolderKanban,
  GraduationCap,
  Mail,
  MapPin,
  Wrench,
} from "lucide-react";
import Link from "next/link";
import { ContactForm } from "@/components/contact-form";
import { ExperienceTimeline } from "@/components/experience-timeline";
import { FloatingNav } from "@/components/floating-nav";
import { HeroSection } from "@/components/hero-section";
import { ProjectExplorer } from "@/components/project-explorer";
import { Reveal } from "@/components/reveal";
import { SiteFooter } from "@/components/site-footer";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { IconBadge } from "@/components/ui/icon-badge";
import { SectionHeading } from "@/components/ui/section-heading";
import { getSiteContent } from "@/lib/content";
import { isSupabaseConfigured } from "@/lib/supabase/server";
import { TechChip } from "@/lib/tech-icons";

export const revalidate = 3600;

export default async function Home() {
  const content = await getSiteContent();
  const groups = [...new Set(content.skills.map((skill) => skill.category))].slice(0, 5);
  const topTech = [...new Set(content.skills.map((s) => s.name))].slice(0, 4);
  const primaryEdu = content.education[0];
  const degreeLabel = primaryEdu
    ? [primaryEdu.specialization || primaryEdu.degree, primaryEdu.passing_year].filter(Boolean).join(" · ")
    : null;

  const selectedProjects = [...content.projects].sort((a, b) => Number(b.featured) - Number(a.featured));

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://monishtembhurne.dev";
  const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: content.profile.name,
    jobTitle: content.profile.headline,
    description: content.siteDescription,
    url: siteUrl,
    email: content.profile.email ? `mailto:${content.profile.email}` : undefined,
    address: content.profile.location
      ? { "@type": "PostalAddress", addressLocality: content.profile.location }
      : undefined,
    sameAs: content.socialLinks.map((link) => link.url),
  };

  return (
    <div className="site-shell">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
      />
      <FloatingNav />

      <main id="main-content">
        {/* 1. Hero (Recruiter First Screen) */}
        <HeroSection
          name={content.profile.name}
          location={content.profile.location}
          headline={content.profile.headline}
          summary={content.profile.summary}
          resumeUrl={content.profile.resume_url}
          socialLinks={content.socialLinks}
          email={content.profile.email}
          degreeLabel={degreeLabel}
          internshipCount={content.experience.length}
          topTech={topTech}
        />

        {/* 2. Selected Work (3-4 Featured Projects) */}
        <section className="content-section projects-section" id="work">
          <div className="container">
            <SectionHeading
              eyebrow="Selected Work"
              title="Projects built for"
              accent="real use."
              description="Each case study covers the problem, stack, architecture, and outcome."
              icon={<FolderKanban size={13} strokeWidth={1.5} />}
            />
            <ProjectExplorer projects={selectedProjects} showFilters={false} limit={4} />
            <div className="section-footer-link">
              <ButtonLink href="/projects" variant="secondary" size="sm" className="btn-arrow-slide">
                <span>View all projects</span>
                <ArrowRight size={14} strokeWidth={1.5} aria-hidden="true" />
              </ButtonLink>
            </div>
          </div>
        </section>

        {/* 3. Experience & Internships */}
        <section className="content-section experience-section" id="experience">
          <div className="container">
            <SectionHeading
              eyebrow="Experience & Internships"
              title="Applied AI &"
              accent="data engineering."
              description="Internships shipping computer vision pipelines, regression workflows, and analytics."
              icon={<BriefcaseBusiness size={13} strokeWidth={1.5} />}
            />
            <ExperienceTimeline items={content.experience} />
          </div>
        </section>

        {/* 4. Education & Skills (Side by side on desktop) */}
        <section className="content-section edu-skills-section" id="education">
          <div className="container edu-skills-grid">
            <div className="edu-column">
              <SectionHeading
                eyebrow="Education"
                title="Academic"
                accent="foundation."
                icon={<GraduationCap size={13} strokeWidth={1.5} />}
              />
              <div className="edu-stack">
                {content.education.map((item) => (
                  <Reveal key={item.id}>
                    <Card className="education-card">
                      <div className="education-card-head">
                        <IconBadge icon={GraduationCap} size={17} tone="accent" />
                        <div>
                          <h3>
                            {item.degree}
                            {item.specialization ? ` · ${item.specialization}` : ""}
                          </h3>
                          <p>{item.institution}</p>
                        </div>
                        {item.passing_year ? <Badge variant="outline">{item.passing_year}</Badge> : null}
                      </div>
                      {item.grade ? <p className="edu-highlight">Grade: {item.grade}</p> : null}
                      {item.description ? <p className="edu-desc">{item.description}</p> : null}
                      {item.certificate_url ? (
                        <Link className="text-link ui-link-underline" href={item.certificate_url} target="_blank">
                          <span>View certificate</span>
                          <ArrowUpRight size={13} strokeWidth={1.5} aria-hidden="true" />
                        </Link>
                      ) : null}
                    </Card>
                  </Reveal>
                ))}

                {content.certifications.length ? (
                  <div className="cert-badge-grid">
                    {content.certifications.map((cert) => (
                      <Card key={cert.id} className="cert-compact-card">
                        <IconBadge icon={Award} size={15} tone="blue" />
                        <div>
                          <strong>{cert.name}</strong>
                          <span>
                            {[cert.issuer, cert.issue_date?.slice(0, 4)].filter(Boolean).join(" · ")}
                          </span>
                        </div>
                      </Card>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>

            <div className="skills-column" id="skills">
              <SectionHeading
                eyebrow="Skills"
                title="Core"
                accent="toolkit."
                icon={<Wrench size={13} strokeWidth={1.5} />}
              />
              <div className="skills-compact-list">
                {groups.map((group) => {
                  const groupSkills = content.skills.filter((skill) => skill.category === group);
                  return (
                    <Reveal key={group}>
                      <Card className="skill-compact-card">
                        <h3>{group}</h3>
                        <div className="skill-pills">
                          {groupSkills.map((skill) => (
                            <TechChip key={skill.id} name={skill.name} />
                          ))}
                        </div>
                      </Card>
                    </Reveal>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* 5. Contact */}
        <section className="contact-section" id="contact">
          <div className="container contact-grid">
            <Reveal>
              <SectionHeading
                eyebrow="Contact"
                title="Let's"
                accent="connect."
                icon={<Mail size={13} strokeWidth={1.5} />}
              />
              <p className="contact-intro">
                Open to Data Science, AI Engineering, and Software Developer roles or project discussions.
              </p>

              <div className="contact-cards">
                {content.profile.email ? (
                  <a href={`mailto:${content.profile.email}`} className="contact-method-card">
                    <IconBadge icon={Mail} size={17} tone="accent" />
                    <div>
                      <span>Email</span>
                      <strong>{content.profile.email}</strong>
                    </div>
                    <ArrowUpRight size={14} strokeWidth={1.5} aria-hidden="true" />
                  </a>
                ) : null}

                {content.socialLinks.slice(0, 3).map((item) => (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    key={item.id}
                    className="contact-method-card"
                  >
                    <IconBadge
                      icon={item.label.toLowerCase().includes("github") ? Code2 : BriefcaseBusiness}
                      size={17}
                      tone="blue"
                    />
                    <div>
                      <span>{item.label}</span>
                      <strong>{item.label} profile</strong>
                    </div>
                    <ArrowUpRight size={14} strokeWidth={1.5} aria-hidden="true" />
                  </a>
                ))}

                {content.profile.location ? (
                  <div className="contact-method-card">
                    <IconBadge icon={MapPin} size={17} tone="neutral" />
                    <div>
                      <span>Location</span>
                      <strong>{content.profile.location}</strong>
                    </div>
                  </div>
                ) : null}
              </div>
            </Reveal>

            <Reveal delay={0.08}>
              <Card className="contact-form-card">
                <ContactForm configured={isSupabaseConfigured()} email={content.profile.email} />
              </Card>
            </Reveal>
          </div>
        </section>
      </main>

      <SiteFooter
        name={content.profile.name}
        email={content.profile.email}
        socialLinks={content.socialLinks}
      />
    </div>
  );
}
