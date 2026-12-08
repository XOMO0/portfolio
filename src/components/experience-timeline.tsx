"use client";

import { motion, useScroll, useSpring } from "framer-motion";
import { BriefcaseBusiness, Calendar, MapPin } from "lucide-react";
import Image from "next/image";
import { useRef } from "react";
import { Reveal } from "@/components/reveal";
import { Badge } from "@/components/ui/badge";
import { IconBadge } from "@/components/ui/icon-badge";
import type { ExperienceItem } from "@/lib/content";
import { TechChip } from "@/lib/tech-icons";
import { useHydratedReducedMotion } from "@/lib/use-reduced-motion";

function formatRange(start: string | null, end: string | null) {
  const formatter = new Intl.DateTimeFormat("en", { month: "short", year: "numeric", timeZone: "UTC" });
  if (!start && !end) return "";
  const from = start ? formatter.format(new Date(`${start.slice(0, 10)}T00:00:00Z`)) : "";
  const to = end ? formatter.format(new Date(`${end.slice(0, 10)}T00:00:00Z`)) : "Present";
  return `${from} — ${to}`;
}

function splitCompanyAndLocation(company: string): { name: string; location: string | null } {
  const idx = company.indexOf(",");
  if (idx === -1) return { name: company, location: null };
  return {
    name: company.slice(0, idx).trim(),
    location: company.slice(idx + 1).trim(),
  };
}

export function ExperienceTimeline({ items }: { items: ExperienceItem[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useHydratedReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 80%", "end 60%"],
  });
  const scaleY = useSpring(scrollYProgress, { stiffness: 180, damping: 28 });

  const sorted = [...items].sort((a, b) => {
    const aDate = a.start_date ?? "";
    const bDate = b.start_date ?? "";
    return bDate.localeCompare(aDate);
  });

  return (
    <div ref={ref} className="timeline">
      <motion.div
        className="timeline-progress-rail"
        style={reduceMotion ? undefined : { scaleY, transformOrigin: "top center" }}
        aria-hidden="true"
      />
      {sorted.map((item, index) => {
        const { name: companyName, location } = splitCompanyAndLocation(item.company);
        const isInternship = item.employment_type?.toLowerCase().includes("intern");
        return (
          <Reveal className="timeline-item" delay={index * 0.06} key={item.id}>
            <span className="timeline-marker" aria-hidden="true" />
            <div className="timeline-date">
              <Calendar size={12} strokeWidth={1.5} aria-hidden="true" />
              <span>{formatRange(item.start_date, item.end_date)}</span>
            </div>
            <div className="timeline-body">
              <div className="timeline-title-row">
                <h3>{item.position}</h3>
                {item.employment_type ? (
                  <Badge variant={isInternship ? "accent" : "default"}>{item.employment_type}</Badge>
                ) : null}
              </div>

              <div className="timeline-company-row">
                <p className="timeline-company">
                  {item.logo_url ? (
                    <Image src={item.logo_url} width={26} height={26} sizes="26px" alt={`${companyName} logo`} />
                  ) : (
                    <IconBadge icon={BriefcaseBusiness} size={15} tone="accent" />
                  )}
                  <span>{companyName}</span>
                </p>
                {location ? (
                  <span className="timeline-location">
                    <MapPin size={12} strokeWidth={1.5} aria-hidden="true" />
                    <span>{location}</span>
                  </span>
                ) : null}
              </div>

              {item.responsibilities.length ? (
                <ul>
                  {item.responsibilities.slice(0, 4).map((responsibility) => (
                    <li key={responsibility}>{responsibility}</li>
                  ))}
                </ul>
              ) : item.description ? (
                <p className="timeline-description">{item.description}</p>
              ) : null}

              <div className="tag-row">
                {item.technologies.map((technology) => (
                  <TechChip key={technology} name={technology} />
                ))}
              </div>
            </div>
          </Reveal>
        );
      })}
    </div>
  );
}
