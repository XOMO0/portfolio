import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { FloatingNav } from "@/components/floating-nav";
import { MarkdownContent } from "@/components/markdown-content";
import { Reveal } from "@/components/reveal";
import { getSiteContent } from "@/lib/content";

export const revalidate = 3600;

export const metadata: Metadata = { title: "About | Monish Tembhurne", description: "About Monish Tembhurne, his education and interests in data science, AI and software." };

export default async function AboutPage() {
  const { profile, education, certifications } = await getSiteContent();
  return (
    <main><FloatingNav />
      <section className="interior-hero container"><p className="eyebrow"><span className="eyebrow-line" />About</p><h1>A little about <span>me.</span></h1><p>{profile.summary}</p></section>
      <section className="content-section"><div className="container about-page-grid"><Reveal><p className="eyebrow"><span className="eyebrow-line" />How I think about the work</p><h2>Curiosity is where the work <span>starts.</span></h2></Reveal><Reveal className="about-page-copy"><MarkdownContent content={profile.about} /><p>My interests span applied machine learning, computer vision, data analysis and building software that makes technical work useful to people.</p><p>I like learning by making: shaping a problem, testing an approach, and improving the experience around the technology.</p><Link className="text-link" href="/#contact">Get in touch <ArrowUpRight size={15} /></Link></Reveal></div></section>
      <section className="content-section"><div className="container"><p className="eyebrow"><span className="eyebrow-line" />Education</p>{education.map((item) => <article className="education-card education-page-card" key={item.id}><span className="education-kicker">{item.passing_year ?? ""}</span><h2>{item.degree}{item.specialization ? ` - ${item.specialization}` : ""}</h2><p>{item.institution}</p>{item.description ? <p>{item.description}</p> : null}{item.certificate_url ? <Link className="text-link" href={item.certificate_url} target="_blank">Open certificate <ArrowUpRight size={14} /></Link> : null}</article>)}</div></section>
      <section className="content-section"><div className="container"><p className="eyebrow"><span className="eyebrow-line" />Certifications</p>{certifications.length ? <div className="certification-list">{certifications.map((item) => <article key={item.id}><span>{item.issue_date ?? ""}</span><h2>{item.name}</h2><p>{item.issuer}</p>{item.description ? <p>{item.description}</p> : null}{item.credential_url ? <a className="text-link" href={item.credential_url} target="_blank" rel="noreferrer">View credential <ArrowUpRight size={14} /></a> : null}{item.file_url ? <Link className="text-link" href={item.file_url} target="_blank">Open certificate PDF <ArrowUpRight size={14} /></Link> : null}</article>)}</div> : <div className="projects-coming compact-coming"><div className="coming-mark">--</div><div><h3>No certifications have been added.</h3><p>This section will show certifications if they are added and published in the portfolio dashboard.</p></div></div>}</div></section>
    </main>
  );
}
