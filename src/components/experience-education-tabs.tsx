"use client";

import { Award, BriefcaseBusiness, GraduationCap, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { ExperienceTimeline } from "@/components/experience-timeline";
import { Badge } from "@/components/ui/badge";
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
            <Card key={item.id} className="education-card">
              <div className="education-card-head">
                <IconBadge icon={GraduationCap} size={17} tone="accent" />
                <div>
                  <h3>
                    {item.degree}
                    {item.specialization ? ` · ${item.specialization}` : ""}
                  </h3>
                  <p>{item.institution}</p>
                </div>
                {item.passing_year ? <Badge variant="outline">{item.passing_year}</Badge> : null}
              </div>
              {item.grade ? <p className="edu-highlight">Grade: {item.grade}</p> : null}
              {item.description ? <p className="edu-desc">{item.description}</p> : null}
              {item.certificate_url ? (
                <Link className="text-link ui-link-underline" href={item.certificate_url} target="_blank">
                  <span>Open certificate</span>
                  <ArrowUpRight size={14} strokeWidth={1.5} aria-hidden="true" />
                </Link>
              ) : null}
            </Card>
          ))}

          {certifications.length ? (
            <div className="cert-badge-grid">
              {certifications.map((cert) => (
                <Card key={cert.id} className="cert-compact-card">
                  <IconBadge icon={Award} size={16} tone="blue" />
                  <div>
                    <strong>{cert.name}</strong>
                    <span>
                      {[cert.issuer, cert.issue_date?.slice(0, 4)].filter(Boolean).join(" · ")}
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
