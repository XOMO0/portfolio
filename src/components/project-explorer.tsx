"use client";

import { ArrowUpRight, Search, SlidersHorizontal } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useMemo, useState } from "react";
import type { ProjectItem } from "@/lib/content";

export function ProjectExplorer({ projects }: { projects: ProjectItem[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All categories");
  const [technology, setTechnology] = useState("All technologies");
  const categories = useMemo(() => ["All categories", ...new Set(projects.map((project) => project.category))], [projects]);
  const technologies = useMemo(() => ["All technologies", ...new Set(projects.flatMap((project) => project.technologies))].sort(), [projects]);
  const filtered = projects.filter((project) => {
    const matchesText = `${project.title} ${project.short_description} ${project.technologies.join(" ")}`.toLowerCase().includes(query.toLowerCase());
    return matchesText && (category === "All categories" || project.category === category) && (technology === "All technologies" || project.technologies.includes(technology));
  });

  return (
    <div className="project-browser">
      {projects.length > 0 && (
        <div className="project-filters">
          <label className="project-search"><Search size={16} /><span className="sr-only">Search projects</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search projects or tools" /></label>
          <label className="filter-select"><SlidersHorizontal size={14} /><span className="sr-only">Filter by category</span><select value={category} onChange={(event) => setCategory(event.target.value)}>{categories.map((item) => <option key={item}>{item}</option>)}</select></label>
          <label className="filter-select"><span className="sr-only">Filter by technology</span><select value={technology} onChange={(event) => setTechnology(event.target.value)}>{technologies.map((item) => <option key={item}>{item}</option>)}</select></label>
        </div>
      )}
      {filtered.length ? (
        <div className="project-grid">
          {filtered.map((project, index) => (
            <article className={`project-card ${index === 0 ? "project-card-featured" : ""}`} key={project.id}>
              <Link href={`/projects/${project.slug}`} className="project-card-link" aria-label={`View ${project.title} details`}>
                <div className={`project-art project-art-${index % 4}`}>
                  {project.cover_url ? <Image src={project.cover_url} alt="" width={1200} height={800} sizes="(max-width: 700px) 100vw, 50vw" unoptimized /> : <div className="project-art-mark"><span>{String(index + 1).padStart(2, "0")}</span><i /></div>}
                  <span className="project-category">{project.category}</span>
                </div>
                <div className="project-card-copy">
                  <div className="project-card-heading"><div><h3>{project.title}</h3><p>{project.short_description}</p></div><span className="project-arrow"><ArrowUpRight size={17} /></span></div>
                  <div className="tag-row">{project.technologies.slice(0, 5).map((item) => <span key={item}>{item}</span>)}</div>
                </div>
              </Link>
            </article>
          ))}
        </div>
      ) : projects.length ? (
        <div className="empty-state"><p>No projects match those filters.</p><button className="subtle-button" onClick={() => { setQuery(""); setCategory("All categories"); setTechnology("All technologies"); }}>Clear filters</button></div>
      ) : (
        <div className="projects-coming"><div className="coming-mark">MT<span>.</span></div><div><p className="micro-label">PROJECTS IN PROGRESS</p><h3>Project stories are taking shape.</h3><p>Published work will appear here once the descriptions, screenshots and demos are ready.</p></div><span className="coming-line" /></div>
      )}
    </div>
  );
}
