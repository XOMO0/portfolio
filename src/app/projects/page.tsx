import type { Metadata } from "next";
import { FloatingNav } from "@/components/floating-nav";
import { ProjectExplorer } from "@/components/project-explorer";
import { getSiteContent } from "@/lib/content";

export const revalidate = 3600;

export const metadata: Metadata = { title: "Projects | Monish Tembhurne", description: "Software products, engineering projects and experiments by Monish Tembhurne." };

export default async function ProjectsPage() {
  const { projects } = await getSiteContent();
  return <main><FloatingNav /><section className="interior-hero container"><p className="eyebrow"><span className="eyebrow-line" />Project archive</p><h1>Things I&apos;ve <span>built.</span></h1><p>Selected software products, engineering projects and experiments. Search by name, category or technology.</p></section><section className="content-section container"><ProjectExplorer projects={projects} /></section></main>;
}
