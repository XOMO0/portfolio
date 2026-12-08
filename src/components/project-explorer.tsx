"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Code2, ExternalLink, FilterX, Play, Search, SlidersHorizontal, Sparkles, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { ProjectItem } from "@/lib/content";
import { DURATION, EASE_OUT } from "@/lib/motion";
import { TechChip } from "@/lib/tech-icons";
import { useHydratedReducedMotion } from "@/lib/use-reduced-motion";

export function ProjectExplorerSkeleton() {
  return (
    <div className="project-browser" aria-busy="true" aria-label="Loading projects">
      <div className="project-grid">
        {[0, 1].map((item) => (
          <div key={item} className="project-card skeleton-card">
            <div className="skeleton-shimmer skeleton-art" />
            <div className="skeleton-copy">
              <div className="skeleton-shimmer skeleton-title" />
              <div className="skeleton-shimmer skeleton-line" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ProjectCardCover({
  src,
  alt,
  index,
}: {
  src: string | null;
  alt: string;
  index: number;
}) {
  const [loaded, setLoaded] = useState(false);
  if (!src) {
    return (
      <div className="project-art-mark" aria-hidden="true">
        <span>{String(index + 1).padStart(2, "0")}</span>
        <i />
      </div>
    );
  }
  return (
    <>
      {!loaded ? <div className="skeleton-shimmer project-art-skeleton" aria-hidden="true" /> : null}
      <Image
        src={src}
        alt={alt}
        width={1200}
        height={720}
        sizes="(max-width: 720px) 100vw, 560px"
        className={loaded ? "is-loaded" : "is-loading"}
        onLoad={() => setLoaded(true)}
      />
    </>
  );
}

function ProjectCardItem({ project, index }: { project: ProjectItem; index: number }) {
  const coverAlt = project.media[0]?.alt_text || project.media[0]?.caption || `${project.title} preview`;

  return (
    <Card className="project-card">
      <Link href={`/projects/${project.slug}`} className="project-art-link" aria-label={`Open ${project.title} case study`}>
        <div className={`project-art project-art-${index % 4}`}>
          <ProjectCardCover src={project.cover_url} alt={coverAlt} index={index} />
          <div className="project-art-badges">
            <Badge variant="outline">{project.category}</Badge>
            <Badge variant={project.featured ? "accent" : "success"}>
              {project.featured ? (
                <>
                  <Sparkles size={11} strokeWidth={1.5} aria-hidden="true" />
                  <span>Featured</span>
                </>
              ) : (
                <span>Published</span>
              )}
            </Badge>
          </div>
        </div>
      </Link>

      <div className="project-card-copy">
        <div className="project-card-heading">
          <div>
            <h3>
              <Link href={`/projects/${project.slug}`} className="ui-link-underline">
                {project.title}
              </Link>
            </h3>
            <p>{project.short_description}</p>
          </div>
          <Link href={`/projects/${project.slug}`} className="project-arrow" aria-label={`Read ${project.title} case study`}>
            <ArrowUpRight size={17} strokeWidth={1.5} aria-hidden="true" />
          </Link>
        </div>

        <div className="tag-row">
          {project.technologies.slice(0, 5).map((item) => (
            <TechChip key={item} name={item} />
          ))}
        </div>

        <div className="project-card-actions">
          <Link href={`/projects/${project.slug}`} className="project-action-link">
            <span>Case study</span>
            <ArrowUpRight size={13} strokeWidth={1.5} aria-hidden="true" />
          </Link>
          {project.live_demo_url ? (
            <a href={project.live_demo_url} target="_blank" rel="noopener noreferrer" className="project-action-link">
              <ExternalLink size={13} strokeWidth={1.5} aria-hidden="true" />
              <span>Live</span>
            </a>
          ) : null}
          {project.github_url ? (
            <a href={project.github_url} target="_blank" rel="noopener noreferrer" className="project-action-link">
              <Code2 size={13} strokeWidth={1.5} aria-hidden="true" />
              <span>Source</span>
            </a>
          ) : null}
          {project.video_url ? (
            <Link href={`/projects/${project.slug}#project-video`} className="project-action-link">
              <Play size={13} strokeWidth={1.5} aria-hidden="true" />
              <span>Video</span>
            </Link>
          ) : null}
        </div>
      </div>
    </Card>
  );
}

function ProjectExplorerInner({
  projects,
  showFilters = true,
  limit,
}: {
  projects: ProjectItem[];
  showFilters?: boolean;
  limit?: number;
}) {
  const reduceMotion = useHydratedReducedMotion();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const query = showFilters ? (searchParams.get("q") ?? "") : "";
  const category = showFilters ? (searchParams.get("category") ?? "All categories") : "All categories";
  const technology = showFilters ? (searchParams.get("tech") ?? "All technologies") : "All technologies";

  const categories = useMemo(
    () => ["All categories", ...new Set(projects.map((project) => project.category))],
    [projects],
  );
  const technologies = useMemo(
    () => ["All technologies", ...new Set(projects.flatMap((project) => project.technologies)).values()].sort(),
    [projects],
  );

  function updateFilters(next: { q?: string; category?: string; tech?: string }) {
    const params = new URLSearchParams(searchParams.toString());
    const nextQ = next.q !== undefined ? next.q : query;
    const nextCat = next.category !== undefined ? next.category : category;
    const nextTech = next.tech !== undefined ? next.tech : technology;

    if (nextQ.trim()) params.set("q", nextQ);
    else params.delete("q");

    if (nextCat && nextCat !== "All categories") params.set("category", nextCat);
    else params.delete("category");

    if (nextTech && nextTech !== "All technologies") params.set("tech", nextTech);
    else params.delete("tech");

    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  function clearAll() {
    router.replace(pathname, { scroll: false });
  }

  const filteredAll = projects.filter((project) => {
    const matchesText = `${project.title} ${project.short_description} ${project.technologies.join(" ")}`
      .toLowerCase()
      .includes(query.trim().toLowerCase());
    return (
      matchesText &&
      (category === "All categories" || project.category === category) &&
      (technology === "All technologies" || project.technologies.includes(technology))
    );
  });

  const displayed = limit ? filteredAll.slice(0, limit) : filteredAll;
  const hasActiveFilters = Boolean(
    showFilters && (query.trim() || category !== "All categories" || technology !== "All technologies"),
  );

  return (
    <div className="project-browser">
      {showFilters && projects.length > 0 ? (
        <div className="project-filters-wrap">
          <div className="project-filters">
            <label className="project-search">
              <Search size={16} strokeWidth={1.5} aria-hidden="true" />
              <span className="sr-only">Search projects</span>
              <input
                value={query}
                onChange={(event) => updateFilters({ q: event.target.value })}
                placeholder="Search projects, outcomes or stack..."
              />
              {query ? (
                <button
                  type="button"
                  className="filter-clear-icon"
                  aria-label="Clear search text"
                  onClick={() => updateFilters({ q: "" })}
                >
                  <X size={14} strokeWidth={1.5} aria-hidden="true" />
                </button>
              ) : null}
            </label>
            <label className="filter-select">
              <SlidersHorizontal size={14} strokeWidth={1.5} aria-hidden="true" />
              <span className="sr-only">Filter by category</span>
              <select value={category} onChange={(event) => updateFilters({ category: event.target.value })}>
                {categories.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>
            <label className="filter-select">
              <span className="sr-only">Filter by technology</span>
              <select value={technology} onChange={(event) => updateFilters({ tech: event.target.value })}>
                {technologies.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {hasActiveFilters ? (
            <div className="active-filter-chips" aria-label="Active filters">
              {query.trim() ? (
                <button type="button" className="active-filter-chip" onClick={() => updateFilters({ q: "" })}>
                  <span>Search: {query.trim()}</span>
                  <X size={12} strokeWidth={1.5} aria-hidden="true" />
                </button>
              ) : null}
              {category !== "All categories" ? (
                <button type="button" className="active-filter-chip" onClick={() => updateFilters({ category: "All categories" })}>
                  <span>Category: {category}</span>
                  <X size={12} strokeWidth={1.5} aria-hidden="true" />
                </button>
              ) : null}
              {technology !== "All technologies" ? (
                <button type="button" className="active-filter-chip" onClick={() => updateFilters({ tech: "All technologies" })}>
                  <span>Tech: {technology}</span>
                  <X size={12} strokeWidth={1.5} aria-hidden="true" />
                </button>
              ) : null}
              <button type="button" className="active-filter-clear-all" onClick={clearAll}>
                <FilterX size={13} strokeWidth={1.5} aria-hidden="true" />
                <span>Clear all</span>
              </button>
            </div>
          ) : null}
        </div>
      ) : null}

      {displayed.length ? (
        <motion.div className="project-grid" layout={!reduceMotion}>
          <AnimatePresence mode="popLayout">
            {displayed.map((project, index) => (
              <motion.article
                layout={!reduceMotion}
                key={project.id}
                className="project-card-shell"
                initial={reduceMotion ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? undefined : { opacity: 0, scale: 0.98 }}
                transition={{ duration: DURATION.base, ease: EASE_OUT }}
              >
                <ProjectCardItem project={project} index={index} />
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>
      ) : projects.length ? (
        <div className="empty-state">
          <p>No projects match those filters.</p>
          <button type="button" className="ui-btn ui-btn-secondary ui-btn-sm" onClick={clearAll}>
            <FilterX size={14} strokeWidth={1.5} aria-hidden="true" />
            <span>Clear all filters</span>
          </button>
        </div>
      ) : (
        <div className="projects-coming">
          <div className="coming-mark" aria-hidden="true">
            MT<span>.</span>
          </div>
          <div>
            <p className="micro-label">PROJECTS IN PROGRESS</p>
            <h3>Case studies are being prepared.</h3>
            <p>Published projects will appear here once finalized in the CMS.</p>
          </div>
        </div>
      )}
    </div>
  );
}

export function ProjectExplorer({
  projects,
  showFilters = true,
  limit,
}: {
  projects: ProjectItem[];
  showFilters?: boolean;
  limit?: number;
}) {
  return (
    <Suspense fallback={<ProjectExplorerSkeleton />}>
      <ProjectExplorerInner projects={projects} showFilters={showFilters} limit={limit} />
    </Suspense>
  );
}
