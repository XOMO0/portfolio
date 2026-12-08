import type { Metadata } from "next";
import { FloatingNav } from "@/components/floating-nav";
import { Reveal } from "@/components/reveal";
import { getSiteContent } from "@/lib/content";

export const revalidate = 3600;

export const metadata: Metadata = { title: "Skills | Monish Tembhurne", description: "Technical skills across data science, machine learning, computer vision and software engineering." };

export default async function SkillsPage() {
  const { skills } = await getSiteContent();
  const groups = [...new Set(skills.map((skill) => skill.category))];
  return <main><FloatingNav /><section className="interior-hero container"><p className="eyebrow"><span className="eyebrow-line" />Skills</p><h1>Tools I work <span>with.</span></h1><p>Technical tools and practices from my work across analytics, AI and software development.</p></section><section className="content-section"><div className="container skills-list">{groups.map((group, index) => <Reveal className="skill-row" key={group}><span className="skill-number">0{index + 1}</span><h3>{group}</h3><div className="skill-pills">{skills.filter((skill) => skill.category === group).map((skill) => <span key={skill.id}>{skill.name}</span>)}</div></Reveal>)}</div></section></main>;
}
