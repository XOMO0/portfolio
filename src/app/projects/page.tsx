import type { Metadata } from "next";
import { FolderKanban } from "lucide-react";
import { FloatingNav } from "@/components/floating-nav";
import { ProjectExplorer } from "@/components/project-explorer";
import { SiteFooter } from "@/components/site-footer";
import { getProfile, getProjects } from "@/lib/content";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "Projects",
  description: "Software products, computer vision pipelines, machine learning benchmarks, and BI analytics by Monish Tembhurne.",
};

export default function ProjectsPage() {
  const projects = getProjects();
  const profile = getProfile();
  return (
    <div className="site-shell">
      <FloatingNav />
      <main id="main-content">
        <section className="interior-hero container">
          <p className="eyebrow">
            <span className="eyebrow-line" aria-hidden="true" />
            <FolderKanban size={13} strokeWidth={1.5} aria-hidden="true" />
            <span>Project archive</span>
          </p>
          <h1>
            Things I&apos;ve <span>built.</span>
          </h1>
          <p>
            Software products, computer vision systems, and data workflows. Filter by category or technology.
          </p>
        </section>
        <section className="content-section container">
          <ProjectExplorer projects={projects} />
        </section>
      </main>
      <SiteFooter name={profile.name} email={profile.email} socialLinks={profile.socialLinks} />
    </div>
  );
}
