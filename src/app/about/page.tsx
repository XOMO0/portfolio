import type { Metadata } from "next";
import { ArrowUpRight, Award, GraduationCap, User } from "lucide-react";
import Link from "next/link";
import { FloatingNav } from "@/components/floating-nav";
import { MarkdownContent } from "@/components/markdown-content";
import { AnimatedCounter } from "@/components/motion/animated-text";
import { Reveal } from "@/components/reveal";
import { SiteFooter } from "@/components/site-footer";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { IconBadge } from "@/components/ui/icon-badge";
import { getSiteContent } from "@/lib/content";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "About",
  description: "About Monish Tembhurne, his education and interests in data science, AI and software.",
};

export default async function AboutPage() {
  const { profile, education, certifications, projects, experience, skills, socialLinks } = await getSiteContent();
  return (
    <div className="site-shell">
      <FloatingNav />
      <main id="main-content">
        <section className="interior-hero container">
          <p className="eyebrow">
            <span className="eyebrow-line" aria-hidden="true" />
            <User size={13} strokeWidth={1.5} aria-hidden="true" />
            <span>About</span>
          </p>
          <h1>
            A little about <span>me.</span>
          </h1>
          <p>{profile.summary}</p>
        </section>

        <section className="content-section">
          <div className="container about-page-grid">
            <Reveal>
              <p className="eyebrow">
                <span className="eyebrow-line" aria-hidden="true" />
                <span>How I think about the work</span>
              </p>
              <h2>
                Curiosity is where the work <span>starts.</span>
              </h2>
              <div className="stats-grid stats-grid-compact">
                <AnimatedCounter value={Math.max(projects.length, 4)} suffix="+" label="Core projects" />
                <AnimatedCounter value={experience.length} label="Internships" />
                <AnimatedCounter value={skills.length} suffix="+" label="Tools" />
              </div>
            </Reveal>

            <Reveal className="about-page-copy">
              <MarkdownContent content={profile.about} />
              <p>
                My interests span applied machine learning, computer vision, data analysis and building software that
                makes technical work useful to people.
              </p>
              <p>
                I like learning by making: shaping a problem, testing an approach, and improving the experience around
                the technology.
              </p>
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
                  {item.passing_year ? <Badge variant="outline">{item.passing_year}</Badge> : null}
                </div>
                {item.grade ? <p className="edu-highlight">Grade: {item.grade}</p> : null}
                {item.description ? <p className="edu-desc">{item.description}</p> : null}
                {item.certificate_url ? (
                  <Link className="text-link ui-link-underline" href={item.certificate_url} target="_blank">
                    <span>Open certificate</span>
                    <ArrowUpRight size={14} strokeWidth={1.5} aria-hidden="true" />
                  </Link>
                ) : null}
              </Card>
            ))}
          </div>
        </section>

        <section className="content-section">
          <div className="container">
            <p className="eyebrow">
              <span className="eyebrow-line" aria-hidden="true" />
              <Award size={13} strokeWidth={1.5} aria-hidden="true" />
              <span>Certifications</span>
            </p>
            {certifications.length ? (
              <div className="certification-list">
                {certifications.map((item) => (
                  <Card key={item.id} className="cert-card">
                    <IconBadge icon={Award} size={17} tone="accent" />
                    <span>{item.issue_date ?? ""}</span>
                    <h2>{item.name}</h2>
                    <p>{item.issuer}</p>
                    {item.description ? <p>{item.description}</p> : null}
                    <div className="cert-links">
                      {item.credential_url ? (
                        <a className="text-link ui-link-underline" href={item.credential_url} target="_blank" rel="noopener noreferrer">
                          <span>View credential</span>
                          <ArrowUpRight size={14} strokeWidth={1.5} aria-hidden="true" />
                        </a>
                      ) : null}
                      {item.file_url ? (
                        <Link className="text-link ui-link-underline" href={item.file_url} target="_blank">
                          <span>Open certificate PDF</span>
                          <ArrowUpRight size={14} strokeWidth={1.5} aria-hidden="true" />
                        </Link>
                      ) : null}
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="projects-coming compact-coming">
                <div className="coming-mark" aria-hidden="true">--</div>
                <div>
                  <h3>No certifications have been added.</h3>
                  <p>This section will show certifications if they are added and published in the portfolio dashboard.</p>
                </div>
              </div>
            )}
          </div>
        </section>
      </main>
      <SiteFooter name={profile.name} email={profile.email} socialLinks={socialLinks} />
    </div>
  );
}
