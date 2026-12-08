"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Code2, ExternalLink, FilterX, Play, Search, SlidersHorizontal, Sparkles, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import { TiltCard } from "@/components/motion/tilt-card";
import { Badge } from "@/components/ui/badge";
import type { ProjectItem } from "@/lib/content";
import { DURATION, EASE_OUT } from "@/lib/motion";
import { TechChip } from "@/lib/tech-icons";
import { useHydratedReducedMotion } from "@/lib/use-reduced-motion";

export function ProjectExplorerSkeleton() {
  return (
    <div className="project-browser" aria-busy="true" aria-label="Loading projects">
      <div className="project-filters skeleton-filters">
        <div className="skeleton-shimmer skeleton-input" />
        <div className="skeleton-shimmer skeleton-select" />
        <div className="skeleton-shimmer skeleton-select" />
      </div>
      <div className="project-grid">
        <div className="project-card project-card-featured skeleton-card">
          <div className="skeleton-shimmer skeleton-art" />
          <div className="skeleton-copy">
            <div className="skeleton-shimmer skeleton-title" />
            <div className="skeleton-shimmer skeleton-line" />
          </div>
        </div>
        <div className="project-card skeleton-card">
          <div className="skeleton-shimmer skeleton-art" />
          <div className="skeleton-copy">
            <div className="skeleton-shimmer skeleton-title" />
            <div className="skeleton-shimmer skeleton-line" />
          </div>
        </div>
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
        height={800}
        sizes="(max-width: 700px) 100vw, (max-width: 1120px) 50vw, 560px"
        className={loaded ? "is-loaded" : "is-loading"}
        onLoad={() => setLoaded(true)}
      />
    </>
  );
}

function ProjectExplorerInner({ projects }: { projects: ProjectItem[] }) {
  const reduceMotion = useHydratedReducedMotion();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const query = searchParams.get("q") ?? "";
  const category = searchParams.get("category") ?? "All categories";
  const technology = searchParams.get("tech") ?? "All technologies";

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

  const filtered = projects.filter((project) => {
    const matchesText = `${project.title} ${project.short_description} ${project.technologies.join(" ")}`
      .toLowerCase()
      .includes(query.trim().toLowerCase());
    return (
      matchesText &&
      (category === "All categories" || project.category === category) &&
      (technology === "All technologies" || project.technologies.includes(technology))
    );
  });

  const hasActiveFilters = Boolean(query.trim() || category !== "All categories" || technology !== "All technologies");

  return (
    <div className="project-browser">
      {projects.length > 0 ? (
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

      {filtered.length ? (
        <motion.div className="project-grid" layout={!reduceMotion}>
          <AnimatePresence mode="popLayout">
            {filtered.map((project, index) => {
              const isFeaturedCard = index === 0 || (project.featured && index % 3 === 0);
              const coverAlt =
                project.media[0]?.alt_text || project.media[0]?.caption || `${project.title} cover preview`;
              return (
                <motion.article
                  layout={!reduceMotion}
                  key={project.id}
                  className={`project-card-shell ${isFeaturedCard ? "project-card-featured" : ""}`}
                  initial={reduceMotion ? false : { opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduceMotion ? undefined : { opacity: 0, scale: 0.97 }}
                  transition={{ duration: DURATION.base, ease: EASE_OUT }}
                >
                  <TiltCard className="project-card">
                    <Link
                      href={`/projects/${project.slug}`}
                      className="project-card-link"
                      aria-label={`View ${project.title} case study`}
                    >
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
                        <div className="project-hover-preview" aria-hidden="true">
                          <span>Read case study</span>
                          <ArrowUpRight size={15} strokeWidth={1.5} />
                        </div>
                      </div>

                      <div className="project-card-copy">
                        <div className="project-card-heading">
                          <div>
                            <h3>{project.title}</h3>
                            <p>{project.short_description}</p>
                          </div>
                          <span className="project-arrow" aria-hidden="true">
                            <ArrowUpRight size={17} strokeWidth={1.5} />
                          </span>
                        </div>

                        <div className="tag-row">
                          {project.technologies.slice(0, 5).map((item) => (
                            <TechChip key={item} name={item} />
                          ))}
                          {project.technologies.length > 5 ? (
                            <span className="ui-tech-chip">+{project.technologies.length - 5} more</span>
                          ) : null}
                        </div>

                        <div className="project-card-meta">
                          {project.github_url ? (
                            <span className="project-meta-pill">
                              <Code2 size={12} strokeWidth={1.5} aria-hidden="true" />
                              Source
                            </span>
                          ) : null}
                          {project.live_demo_url ? (
                            <span className="project-meta-pill">
                              <ExternalLink size={12} strokeWidth={1.5} aria-hidden="true" />
                              Live demo
                            </span>
                          ) : null}
                          {project.video_url ? (
                            <span className="project-meta-pill">
                              <Play size={12} strokeWidth={1.5} aria-hidden="true" />
                              Demo video
                            </span>
                          ) : null}
                        </div>
                      </div>
                    </Link>
                  </TiltCard>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </motion.div>
      ) : projects.length ? (
        <div className="empty-state">
          <p>No published projects match those filters.</p>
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
            <p>
              Published work will appear here once screenshots, verified outcomes, and interactive walkthroughs are
              ready.
            </p>
          </div>
          <span className="coming-line" aria-hidden="true" />
        </div>
      )}
    </div>
  );
}

export function ProjectExplorer({ projects }: { projects: ProjectItem[] }) {
  return (
    <Suspense fallback={<ProjectExplorerSkeleton />}>
      <ProjectExplorerInner projects={projects} />
    </Suspense>
  );
}
