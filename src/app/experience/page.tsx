import type { Metadata } from "next";
import Image from "next/image";
import { FloatingNav } from "@/components/floating-nav";
import { Reveal } from "@/components/reveal";
import { getSiteContent } from "@/lib/content";

export const revalidate = 3600;

export const metadata: Metadata = { title: "Experience | Monish Tembhurne", description: "Internship experience in computer vision, machine learning and business intelligence." };

export default async function ExperiencePage() {
  const { experience } = await getSiteContent();
  return <main><FloatingNav /><section className="interior-hero container"><p className="eyebrow"><span className="eyebrow-line" />Experience</p><h1>Learning by <span>building.</span></h1><p>Internship experience across computer vision, data science and business intelligence.</p></section><section className="content-section"><div className="container"><div className="timeline">{experience.map((item, index) => <Reveal className="timeline-item" key={item.id} delay={index * 0.08}><span className="timeline-marker" /><div className="timeline-date">{formatRange(item.start_date, item.end_date)}</div><div className="timeline-body"><p className="timeline-kind">{item.employment_type ?? "Experience"}</p><h3>{item.position}</h3><p className="timeline-company">{item.logo_url ? <Image src={item.logo_url} width={24} height={24} unoptimized alt="" /> : null}{item.company}</p>{item.description ? <p className="timeline-description">{item.description}</p> : null}{item.responsibilities.length ? <ul>{item.responsibilities.map((line) => <li key={line}>{line}</li>)}</ul> : null}<div className="tag-row">{item.technologies.map((tech) => <span key={tech}>{tech}</span>)}</div></div></Reveal>)}</div></div></section></main>;
}

function formatRange(start: string | null, end: string | null) {
  const format = (value: string) => new Intl.DateTimeFormat("en", { month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(`${value.slice(0, 10)}T00:00:00Z`));
  return `${start ? format(start) : ""}${start || end ? " — " : ""}${end ? format(end) : "Present"}`;
}
