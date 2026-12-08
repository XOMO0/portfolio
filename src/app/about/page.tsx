import type { Metadata } from "next";
import { ArrowUpRight, Award, GraduationCap, User } from "lucide-react";
import Link from "next/link";
import { FloatingNav } from "@/components/floating-nav";
import { AnimatedCounter } from "@/components/motion/animated-text";
import { Reveal } from "@/components/reveal";
import { SiteFooter } from "@/components/site-footer";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { IconBadge } from "@/components/ui/icon-badge";
import { getCertifications, getEducation, getExperience, getProfile, getProjects, getSkills } from "@/lib/content";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "Education & Background",
  description: "Academic credentials, certifications, and background for Monish Tembhurne.",
};

export default function AboutPage() {
  const profile = getProfile();
  const education = getEducation();
  const certifications = getCertifications();
  const projects = getProjects();
  const experience = getExperience();
  const skills = getSkills();

  return (
    <div className="site-shell">
      <FloatingNav />
      <main id="main-content">
        <section className="interior-hero container">
          <p className="eyebrow">
            <span className="eyebrow-line" aria-hidden="true" />
            <User size={13} strokeWidth={1.5} aria-hidden="true" />
            <span>Education &amp; Background</span>
          </p>
          <h1>
            Academic <span>foundation.</span>
          </h1>
          <p>{profile.shortBio}</p>
        </section>

        <section className="content-section">
          <div className="container about-page-grid">
            <Reveal>
              <p className="eyebrow">
                <span className="eyebrow-line" aria-hidden="true" />
                <span>Snapshot</span>
              </p>
              <h2>
                Data Science &amp; <span>Software.</span>
              </h2>
              <div className="stats-grid stats-grid-compact">
                <AnimatedCounter value={projects.length} label="Published projects" />
                <AnimatedCounter value={experience.length} label="Internships" />
                <AnimatedCounter value={skills.length} label="Skills listed" />
              </div>
            </Reveal>

            <Reveal className="about-page-copy">
              <p>{profile.about || profile.shortBio}</p>
              <Link className="text-link ui-link-underline" href="/#contact">
                <span>Get in touch</span>
                <ArrowUpRight size={15} strokeWidth={1.5} aria-hidden="true" />
              </Link>
            </Reveal>
          </div>
        </section>

        <section className="content-section">
          <div className="container">
            <p className="eyebrow">
              <span className="eyebrow-line" aria-hidden="true" />
              <GraduationCap size={13} strokeWidth={1.5} aria-hidden="true" />
              <span>Education</span>
            </p>
            {education.map((item) => (
              <Card className="education-card education-page-card" key={item.id}>
                <div className="education-card-head">
                  <IconBadge icon={GraduationCap} size={17} tone="accent" />
                  <div>
                    <h2>
                      {item.degree}
                      {item.specialization ? ` · ${item.specialization}` : ""}
                    </h2>
                    <p>{item.institution}</p>
                  </div>
                  {item.endYear ? <Badge variant="outline">{item.endYear}</Badge> : null}
                </div>
                {item.grade ? <p className="edu-highlight">Grade: {item.grade}</p> : null}
                {item.highlights ? <p className="edu-desc">{item.highlights}</p> : null}
                {item.certificate ? (
                  <Link className="text-link ui-link-underline" href={item.certificate} target="_blank">
                    <span>Open certificate</span>
                    <ArrowUpRight size={14} strokeWidth={1.5} aria-hidden="true" />
                  </Link>
                ) : null}
              </Card>
            ))}
          </div>
        </section>

        {certifications.length ? (
          <section className="content-section">
            <div className="container">
              <p className="eyebrow">
                <span className="eyebrow-line" aria-hidden="true" />
                <Award size={13} strokeWidth={1.5} aria-hidden="true" />
                <span>Certifications</span>
              </p>
              <div className="certification-list">
                {certifications.map((item) => (
                  <Card key={item.id} className="cert-card">
                    <IconBadge icon={Award} size={17} tone="accent" />
                    <span>{item.year}</span>
                    <h2>{item.title}</h2>
                    <p>{item.issuer}</p>
                    <div className="cert-links">
                      {item.link ? (
                        <a className="text-link ui-link-underline" href={item.link} target="_blank" rel="noopener noreferrer">
                          <span>View credential</span>
                          <ArrowUpRight size={14} strokeWidth={1.5} aria-hidden="true" />
                        </a>
                      ) : null}
                      {item.certificate ? (
                        <Link className="text-link ui-link-underline" href={item.certificate} target="_blank">
                          <span>Open certificate PDF</span>
                          <ArrowUpRight size={14} strokeWidth={1.5} aria-hidden="true" />
                        </Link>
                      ) : null}
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          </section>
        ) : null}
      </main>
      <SiteFooter name={profile.name} email={profile.email} socialLinks={profile.socialLinks} />
    </div>
  );
}
