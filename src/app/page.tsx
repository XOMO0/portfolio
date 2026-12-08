import { ArrowDown, ArrowRight, ArrowUpRight, BriefcaseBusiness, Code2, MapPin } from "lucide-react";
import { ContactForm } from "@/components/contact-form";
import { FloatingNav } from "@/components/floating-nav";
import { ProjectExplorer } from "@/components/project-explorer";
import { MarkdownContent } from "@/components/markdown-content";
import { Reveal } from "@/components/reveal";
import Link from "next/link";
import Image from "next/image";
import { getSiteContent } from "@/lib/content";
import { isSupabaseConfigured } from "@/lib/supabase/server";

export const revalidate = 3600;

export default async function Home() {
  const content = await getSiteContent();
  const groups = [...new Set(content.skills.map((skill) => skill.category))];

  return (
    <main>
      <FloatingNav />

      <section className="hero-section" id="home">
        <div className="hero-glow hero-glow-purple" />
        <div className="hero-glow hero-glow-blue" />
        <Reveal className="hero-content">
          <p className="eyebrow"><span className="eyebrow-line" />{content.profile.location}</p>
          <h1>Hey, I&apos;m <span>Monish.</span></h1>
          <p className="hero-subtitle">{content.profile.headline}</p>
          <div className="hero-intro"><MarkdownContent content={content.profile.summary} /></div>
          <p className="hero-support">Exploring the intersection of AI, computer vision, data science and software engineering.</p>
          <div className="hero-actions">
            <a className="button button-primary" href="#projects">Explore my projects <ArrowRight size={16} /></a>
            <a className="button button-outline" href="#about">More about me <ArrowDown size={15} /></a>
            {content.profile.resume_url ? <a className="button button-text" href={content.profile.resume_url} target="_blank" rel="noreferrer">Download resume <ArrowUpRight size={15} /></a> : null}
          </div>
          <div className="hero-links">
            {content.socialLinks.map((item) => <a href={item.url} target="_blank" rel="noreferrer" key={item.id}>{item.label.toLowerCase().includes("github") ? <Code2 size={16} /> : <BriefcaseBusiness size={16} />} {item.label} <ArrowUpRight size={12} /></a>)}
            {!content.socialLinks.some((item) => item.label.toLowerCase().includes("github")) ? <span className="social-pending"><Code2 size={16} /> GitHub link can be added in the dashboard</span> : null}
          </div>
        </Reveal>
        <a className="hero-scroll" href="#projects"><span><ArrowDown size={15} /></span> Scroll to explore</a>
        <div className="hero-index">01 <i /> 06</div>
      </section>

      <section className="content-section projects-section" id="projects">
        <div className="container">
          <Reveal className="section-headline">
            <p className="eyebrow"><span className="eyebrow-line" />Selected work</p>
            <div className="headline-row"><h2>Things I&apos;ve <span>built.</span></h2><p>Selected software products, engineering projects and experiments.</p></div>
          </Reveal>
          <ProjectExplorer projects={content.projects} />
          <div className="section-footer-link"><Link href="/projects">Explore the project archive <ArrowUpRight size={15} /></Link></div>
        </div>
      </section>

      <section className="content-section experience-section" id="experience">
        <div className="container">
          <Reveal className="section-headline">
            <p className="eyebrow"><span className="eyebrow-line" />Experience</p>
            <div className="headline-row"><h2>Learning by <span>building.</span></h2><p>Internships where I applied data science and computer vision to practical problems.</p></div>
          </Reveal>
          <div className="timeline">
            {content.experience.map((item, index) => (
              <Reveal className="timeline-item" delay={index * 0.08} key={item.id}>
                <span className="timeline-marker" />
                <div className="timeline-date">{formatRange(item.start_date, item.end_date)}</div>
                <div className="timeline-body"><p className="timeline-kind">{item.employment_type ?? "Experience"}</p><h3>{item.position}</h3><p className="timeline-company">{item.logo_url ? <Image src={item.logo_url} width={24} height={24} unoptimized alt="" /> : null}{item.company}</p><p className="timeline-description">{item.description}</p>
                  {item.responsibilities.length ? <ul>{item.responsibilities.map((responsibility) => <li key={responsibility}>{responsibility}</li>)}</ul> : null}
                  <div className="tag-row">{item.technologies.map((technology) => <span key={technology}>{technology}</span>)}</div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="content-section skills-section" id="skills">
        <div className="container">
          <Reveal className="section-headline">
            <p className="eyebrow"><span className="eyebrow-line" />Technical toolkit</p>
            <div className="headline-row"><h2>Tools I work <span>with.</span></h2><p>A practical mix of machine learning, analytics, software and engineering tools.</p></div>
          </Reveal>
          <div className="skills-list">
            {groups.map((group, index) => (
              <Reveal className="skill-row" delay={index * 0.04} key={group}>
                <span className="skill-number">0{index + 1}</span><h3>{group}</h3>
                <div className="skill-pills">{content.skills.filter((skill) => skill.category === group).map((skill) => <span key={skill.id}>{skill.name}</span>)}</div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="content-section about-section" id="about">
        <div className="container about-grid">
          <Reveal>
            <p className="eyebrow"><span className="eyebrow-line" />A little about me</p>
            <h2>Curiosity is where the work <span>starts.</span></h2>
          </Reveal>
          <Reveal className="about-copy" delay={0.08}>
            <MarkdownContent content={content.profile.about} />
            <p>I enjoy working at the point where data, intelligent systems and useful software meet — and learning through the process of making things work.</p>
            <div className="education-card"><span className="education-kicker">EDUCATION</span><h3>{content.education[0]?.degree} {content.education[0]?.specialization ? `· ${content.education[0].specialization}` : ""}</h3><p>{content.education[0]?.institution}</p><span className="education-year">{content.education[0]?.passing_year}</span></div>
          </Reveal>
        </div>
      </section>

      <section className="resume-teaser-section content-section">
        <div className="container resume-teaser">
          <Reveal><p className="eyebrow"><span className="eyebrow-line" />Professional profile</p><h2>Experience and skills, <span>in one place.</span></h2><p>{content.resume.summary}</p></Reveal>
          <Link className="button button-primary" href="/resume">View interactive resume <ArrowUpRight size={15} /></Link>
        </div>
      </section>

      <section className="contact-section" id="contact">
        <div className="container contact-grid">
          <Reveal>
            <p className="eyebrow"><span className="eyebrow-line" />Contact</p>
            <h2>Let&apos;s build something <span>meaningful.</span></h2>
            <p className="contact-intro">Have an interesting problem or a project in mind? I&apos;d be glad to hear about it.</p>
            <div className="contact-details"><a href={`mailto:${content.profile.email}`}>{content.profile.email} <ArrowUpRight size={14} /></a>{content.socialLinks.slice(0, 3).map((item) => <a href={item.url} target="_blank" rel="noreferrer" key={item.id}>{item.label} <ArrowUpRight size={14} /></a>)}<span><MapPin size={14} />{content.profile.location}</span></div>
          </Reveal>
          <Reveal delay={0.1}><ContactForm configured={isSupabaseConfigured()} email={content.profile.email} /></Reveal>
        </div>
      </section>

      <footer className="site-footer container"><a className="footer-monogram" href="#home">M<span>.</span></a><p>Thoughtfully built by {content.profile.name}.</p><a href="#home">Back to top ↑</a><span>© 2026</span></footer>
    </main>
  );
}

function formatRange(start: string | null, end: string | null) {
  const formatter = new Intl.DateTimeFormat("en", { month: "short", year: "numeric", timeZone: "UTC" });
  if (!start && !end) return "";
  const from = start ? formatter.format(new Date(`${start.slice(0, 10)}T00:00:00Z`)) : "";
  const to = end ? formatter.format(new Date(`${end.slice(0, 10)}T00:00:00Z`)) : "Present";
  return `${from} — ${to}`;
}
