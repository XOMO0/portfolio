"use client";

import { motion, useScroll, useSpring } from "framer-motion";
import { BriefcaseBusiness, Calendar, MapPin } from "lucide-react";
import Image from "next/image";
import { useRef } from "react";
import { Reveal } from "@/components/reveal";
import { CertificateDocLinks } from "@/components/certificate-viewer";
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

export function ExperienceTimeline({ items }: { items: ExperienceItem[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useHydratedReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 80%", "end 60%"],
  });
  const scaleY = useSpring(scrollYProgress, { stiffness: 180, damping: 28 });

  const sorted = [...items].sort((a, b) => b.start.localeCompare(a.start));

  return (
    <div ref={ref} className="timeline">
      <motion.div
        className="timeline-progress-rail"
        style={reduceMotion ? undefined : { scaleY, transformOrigin: "top center" }}
        aria-hidden="true"
      />
      {sorted.map((item, index) => {
        const isInternship = item.type.toLowerCase().includes("intern");
        return (
          <Reveal className="timeline-item" delay={index * 0.06} key={item.id}>
            <span className="timeline-marker" aria-hidden="true" />
            <div className="timeline-date">
              <Calendar size={12} strokeWidth={1.5} aria-hidden="true" />
              <span>{formatRange(item.start, item.end)}</span>
            </div>
            <div className="timeline-body">
              <div className="timeline-title-row">
                <h3>{item.role}</h3>
                <Badge variant={isInternship ? "accent" : "default"}>{item.type}</Badge>
              </div>

              <div className="timeline-company-row">
                <p className="timeline-company">
                  {item.logo ? (
                    <span className="timeline-company-logo">
                      <Image
                        src={item.logo.src}
                        width={item.logo.width}
                        height={item.logo.height}
                        sizes="96px"
                        unoptimized={item.logo.src.endsWith(".svg")}
                        alt={item.logo.alt}
                      />
                    </span>
                  ) : (
                    <IconBadge icon={BriefcaseBusiness} size={15} tone="accent" />
                  )}
                  <span>{item.company}</span>
                </p>
                {item.location ? (
                  <span className="timeline-location">
                    {item.countryFlag ? (
                      <Image
                        src={item.countryFlag.src}
                        width={item.countryFlag.width}
                        height={item.countryFlag.height}
                        sizes="18px"
                        unoptimized={item.countryFlag.src.endsWith(".svg")}
                        alt={item.countryFlag.alt}
                        className="location-flag"
                      />
                    ) : (
                      <MapPin size={12} strokeWidth={1.5} aria-hidden="true" />
                    )}
                    <span>{item.location}</span>
                  </span>
                ) : null}
              </div>

              {item.bullets.length ? (
                <ul>
                  {item.bullets.slice(0, 4).map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>
              ) : item.description ? (
                <p className="timeline-description">{item.description}</p>
              ) : null}

              <div className="tag-row">
                {item.tech.map((technology) => (
                  <TechChip key={technology} name={technology} />
                ))}
              </div>

              {item.documents?.length ? (
                <CertificateDocLinks
                  subtitle={[item.company, item.location, formatRange(item.start, item.end)].filter(Boolean).join(" · ")}
                  documents={item.documents}
                />
              ) : null}
            </div>
          </Reveal>
        );
      })}
    </div>
  );
}
