"use client";

import { Award, BriefcaseBusiness, GraduationCap } from "lucide-react";
import { useState } from "react";
import { EducationCard } from "@/components/education-card";
import { ExperienceTimeline } from "@/components/experience-timeline";
import { Card } from "@/components/ui/card";
import { IconBadge } from "@/components/ui/icon-badge";
import type { CertificationItem, EducationItem, ExperienceItem } from "@/lib/content";

export function ExperienceEducationTabs({
  experience,
  education,
  certifications,
}: {
  experience: ExperienceItem[];
  education: EducationItem[];
  certifications: CertificationItem[];
}) {
  const [tab, setTab] = useState<"experience" | "education">("experience");

  return (
    <div className="exp-edu-tabs-wrap">
      <div className="segmented-tabs" role="tablist" aria-label="Experience and Education">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "experience"}
          className={`segmented-tab ${tab === "experience" ? "is-active" : ""}`}
          onClick={() => setTab("experience")}
        >
          <BriefcaseBusiness size={14} strokeWidth={1.5} aria-hidden="true" />
          <span>Experience &amp; Internships</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "education"}
          className={`segmented-tab ${tab === "education" ? "is-active" : ""}`}
          onClick={() => setTab("education")}
        >
          <GraduationCap size={14} strokeWidth={1.5} aria-hidden="true" />
          <span>Education &amp; Certifications</span>
        </button>
      </div>

      {tab === "experience" ? (
        <div role="tabpanel" aria-label="Experience and Internships">
          <ExperienceTimeline items={experience} />
        </div>
      ) : (
        <div role="tabpanel" aria-label="Education and Certifications" className="edu-panel-stack">
          {education.map((item) => (
            <EducationCard key={item.id} item={item} />
          ))}

          {certifications.length ? (
            <div className="cert-badge-grid">
              {certifications.map((cert) => (
                <Card key={cert.id} className="cert-compact-card">
                  <IconBadge icon={Award} size={16} tone="blue" />
                  <div>
                    <strong>{cert.title}</strong>
                    <span>
                      {[cert.issuer, cert.year].filter(Boolean).join(" · ")}
                    </span>
                  </div>
                </Card>
              ))}
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
