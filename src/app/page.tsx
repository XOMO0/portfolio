import {
  ArrowUpRight,
  Award,
  BrainCircuit,
  BriefcaseBusiness,
  Code2,
  Cpu,
  FileText,
  FolderKanban,
  GraduationCap,
  Layers,
  Mail,
  MapPin,
  Sparkles,
  User,
  Wrench,
} from "lucide-react";
import Link from "next/link";
import { ContactForm } from "@/components/contact-form";
import { ExperienceTimeline } from "@/components/experience-timeline";
import { FloatingNav } from "@/components/floating-nav";
import { HeroSection } from "@/components/hero-section";
import { MarkdownContent } from "@/components/markdown-content";
import { AnimatedCounter, TechMarquee } from "@/components/motion/animated-text";
import { ParallaxLayer } from "@/components/motion/parallax-layer";
import { Stagger, StaggerItem } from "@/components/motion/stagger";
import { ProjectExplorer } from "@/components/project-explorer";
import { Reveal } from "@/components/reveal";
import { SiteFooter } from "@/components/site-footer";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { IconBadge } from "@/components/ui/icon-badge";
import { SectionHeading } from "@/components/ui/section-heading";
import { getSiteContent } from "@/lib/content";
import { isSupabaseConfigured } from "@/lib/supabase/server";
import { getTechIcon, TechChip } from "@/lib/tech-icons";

export const revalidate = 3600;

export default async function Home() {
  const content = await getSiteContent();
  const groups = [...new Set(content.skills.map((skill) => skill.category))];
  const marqueeTech = [...new Set([
    ...content.skills.map((s) => s.name),
    ...content.projects.flatMap((p) => p.technologies),
  ])].slice(0, 16);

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

  const strengths = [
    {
      title: "Applied ML & Vision",
      description: "CPU-optimized computer vision pipelines and reproducible regression workflows tracked with MLflow.",
      icon: BrainCircuit,
    },
    {
      title: "Product Engineering",
      description: "Offline-first desktop & full-stack web apps engineered with clean schemas, automated tests, and CI/CD.",
      icon: Layers,
    },
    {
      title: "Data Storytelling",
      description: "Turning raw operational datasets into clear DAX models, Power BI dashboards, and measurable decisions.",
      icon: Cpu,
    },
  ];

  return (
    <div className="site-shell">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
      />
      <FloatingNav />

      <main id="main-content">
        <HeroSection
          name={content.profile.name}
          location={content.profile.location}
          headline={content.profile.headline}
          summary={content.profile.summary}
          resumeUrl={content.profile.resume_url}
          socialLinks={content.socialLinks}
        />

        <TechMarquee items={marqueeTech} />

        <section className="content-section projects-section" id="projects">
          <div className="container">
            <SectionHeading
              eyebrow="Selected work"
              title="Things I've"
              accent="built."
              description="Selected software products, engineering projects and experiments."
              icon={<FolderKanban size={13} strokeWidth={1.5} />}
            />
            <ProjectExplorer projects={content.projects} />
            <div className="section-footer-link">
              <Link href="/projects" className="ui-link-underline">
                <span>Explore the project archive</span>
                <ArrowUpRight size={15} strokeWidth={1.5} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>

        <section className="content-section experience-section" id="experience">
          <div className="container">
            <SectionHeading
              eyebrow="Experience"
              title="Learning by"
              accent="building."
              description="Internships where I applied data science and computer vision to practical problems."
              icon={<BriefcaseBusiness size={13} strokeWidth={1.5} />}
            />
            <ExperienceTimeline items={content.experience} />
          </div>
        </section>

        <section className="content-section skills-section" id="skills">
          <div className="container">
            <SectionHeading
              eyebrow="Technical toolkit"
              title="Tools I work"
              accent="with."
              description="A practical mix of machine learning, analytics, software and engineering tools."
              icon={<Wrench size={13} strokeWidth={1.5} />}
            />
            <Stagger className="skills-bento">
              {groups.map((group) => {
                const groupSkills = content.skills.filter((skill) => skill.category === group);
                const GroupIcon = getTechIcon(groupSkills[0]?.name || group);
                return (
                  <StaggerItem key={group}>
                    <Card className="skill-group-card">
                      <div className="skill-group-head">
                        <IconBadge icon={GroupIcon} size={18} tone="accent" />
                        <div>
                          <h3>{group}</h3>
                          <span>{groupSkills.length} tools</span>
                        </div>
                      </div>
                      <div className="skill-pills">
                        {groupSkills.map((skill) => (
                          <TechChip key={skill.id} name={skill.name} />
                        ))}
                      </div>
                    </Card>
                  </StaggerItem>
                );
              })}
            </Stagger>
          </div>
        </section>

        <section className="content-section about-section" id="about">
          <div className="container about-grid">
            <div>
              <SectionHeading
                eyebrow="A little about me"
                title="Curiosity is where the work"
                accent="starts."
                icon={<User size={13} strokeWidth={1.5} />}
              />
              <ParallaxLayer offset={18} className="stats-grid">
                <AnimatedCounter
                  value={Math.max(content.projects.length, 4)}
                  suffix="+"
                  label="Core projects"
                />
                <AnimatedCounter
                  value={content.experience.length}
                  label="Internships"
                />
                <AnimatedCounter
                  value={content.skills.length}
                  suffix="+"
                  label="Technologies"
                />
                <AnimatedCounter
                  value={content.education[0]?.passing_year ?? 2025}
                  label="B.Tech Data Science"
                />
              </ParallaxLayer>
            </div>

            <Reveal className="about-copy" delay={0.08}>
              <MarkdownContent content={content.profile.about} />
              <p>
                I enjoy working at the point where data, intelligent systems and useful software meet — and learning
                through the process of making things work.
              </p>

              <div className="strengths-grid">
                {strengths.map((item) => (
                  <Card key={item.title} className="strength-card">
                    <IconBadge icon={item.icon} size={17} tone="blue" />
                    <div>
                      <h3>{item.title}</h3>
                      <p>{item.description}</p>
                    </div>
                  </Card>
                ))}
              </div>

              {content.education[0] ? (
                <div className="education-card">
                  <span className="education-kicker">
                    <GraduationCap size={13} strokeWidth={1.5} aria-hidden="true" /> EDUCATION
                  </span>
                  <h3>
                    {content.education[0].degree}
                    {content.education[0].specialization ? ` · ${content.education[0].specialization}` : ""}
                  </h3>
                  <p>{content.education[0].institution}</p>
                  <span className="education-year">{content.education[0].passing_year}</span>
                </div>
              ) : null}

              {content.certifications.length ? (
                <div className="home-cert-note">
                  <Award size={15} strokeWidth={1.5} aria-hidden="true" />
                  <span>{content.certifications.length} verified certifications</span>
                  <Link href="/about" className="ui-link-underline">
                    View credentials
                    <ArrowUpRight size={13} strokeWidth={1.5} aria-hidden="true" />
                  </Link>
                </div>
              ) : null}
            </Reveal>
          </div>
        </section>

        <section className="resume-teaser-section content-section">
          <div className="container">
            <Card className="resume-teaser">
              <Reveal>
                <p className="eyebrow">
                  <span className="eyebrow-line" aria-hidden="true" />
                  <FileText size={13} strokeWidth={1.5} aria-hidden="true" />
                  <span>Professional profile</span>
                </p>
                <h2>
                  Experience and skills, <span>in one place.</span>
                </h2>
                <p>{content.resume.summary}</p>
              </Reveal>
              <ButtonLink href="/resume" variant="primary" size="md" className="btn-arrow-slide">
                <span>View interactive resume</span>
                <ArrowUpRight size={15} strokeWidth={1.5} aria-hidden="true" />
              </ButtonLink>
            </Card>
          </div>
        </section>

        <section className="contact-section" id="contact">
          <div className="container contact-grid">
            <Reveal>
              <SectionHeading
                eyebrow="Contact"
                title="Let's build something"
                accent="meaningful."
                icon={<Sparkles size={13} strokeWidth={1.5} />}
              />
              <p className="contact-intro">
                Have an interesting problem, internship, or engineering role in mind? I&apos;d be glad to hear about it.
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
                      <strong>Connect on {item.label}</strong>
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

            <Reveal delay={0.1}>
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
