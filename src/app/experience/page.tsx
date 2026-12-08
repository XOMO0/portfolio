import type { Metadata } from "next";
import { BriefcaseBusiness } from "lucide-react";
import { ExperienceEducationTabs } from "@/components/experience-education-tabs";
import { FloatingNav } from "@/components/floating-nav";
import { SiteFooter } from "@/components/site-footer";
import { getCertifications, getEducation, getExperience, getProfile } from "@/lib/content";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "Experience & Education",
  description: "Internship experience in computer vision, machine learning, and business intelligence alongside academic credentials.",
};

export default function ExperiencePage() {
  const profile = getProfile();
  const experience = getExperience();
  const education = getEducation();
  const certifications = getCertifications();

  return (
    <div className="site-shell">
      <FloatingNav />
      <main id="main-content">
        <section className="interior-hero container">
          <p className="eyebrow">
            <span className="eyebrow-line" aria-hidden="true" />
            <BriefcaseBusiness size={13} strokeWidth={1.5} aria-hidden="true" />
            <span>Experience &amp; Education</span>
          </p>
          <h1>
            Track record &amp; <span>credentials.</span>
          </h1>
          <p>Internships across computer vision and data science, plus formal degree and certifications.</p>
        </section>
        <section className="content-section">
          <div className="container">
            <ExperienceEducationTabs
              experience={experience}
              education={education}
              certifications={certifications}
            />
          </div>
        </section>
      </main>
      <SiteFooter name={profile.name} email={profile.email} socialLinks={profile.socialLinks} />
    </div>
  );
}
