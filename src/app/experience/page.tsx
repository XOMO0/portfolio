import type { Metadata } from "next";
import { BriefcaseBusiness } from "lucide-react";
import { ExperienceTimeline } from "@/components/experience-timeline";
import { FloatingNav } from "@/components/floating-nav";
import { SiteFooter } from "@/components/site-footer";
import { getSiteContent } from "@/lib/content";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Experience",
  description: "Internship experience in computer vision, machine learning and business intelligence.",
};

export default async function ExperiencePage() {
  const { experience, profile, socialLinks } = await getSiteContent();
  return (
    <div className="site-shell">
      <FloatingNav />
      <main id="main-content">
        <section className="interior-hero container">
          <p className="eyebrow">
            <span className="eyebrow-line" aria-hidden="true" />
            <BriefcaseBusiness size={13} strokeWidth={1.5} aria-hidden="true" />
            <span>Experience</span>
          </p>
          <h1>
            Learning by <span>building.</span>
          </h1>
          <p>Internship experience across computer vision, data science and business intelligence.</p>
        </section>
        <section className="content-section">
          <div className="container">
            <ExperienceTimeline items={experience} />
          </div>
        </section>
      </main>
      <SiteFooter name={profile.name} email={profile.email} socialLinks={socialLinks} />
    </div>
  );
}
