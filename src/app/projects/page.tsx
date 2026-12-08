import type { Metadata } from "next";
import { FolderKanban } from "lucide-react";
import { FloatingNav } from "@/components/floating-nav";
import { ProjectExplorer } from "@/components/project-explorer";
import { SiteFooter } from "@/components/site-footer";
import { getSiteContent } from "@/lib/content";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Projects",
  description: "Software products, engineering projects and experiments by Monish Tembhurne.",
};

export default async function ProjectsPage() {
  const { projects, profile, socialLinks } = await getSiteContent();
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
            Selected software products, engineering projects and experiments. Search by outcome, category or
            technology.
          </p>
        </section>
        <section className="content-section container">
          <ProjectExplorer projects={projects} />
        </section>
      </main>
      <SiteFooter name={profile.name} email={profile.email} socialLinks={socialLinks} />
    </div>
  );
}
