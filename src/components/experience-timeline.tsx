"use client";

import { motion, useScroll, useSpring } from "framer-motion";
import { BriefcaseBusiness, Calendar } from "lucide-react";
import Image from "next/image";
import { useRef } from "react";
import { Reveal } from "@/components/reveal";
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

  return (
    <div ref={ref} className="timeline">
      <motion.div
        className="timeline-progress-rail"
        style={reduceMotion ? undefined : { scaleY, transformOrigin: "top center" }}
        aria-hidden="true"
      />
      {items.map((item, index) => (
        <Reveal className="timeline-item" delay={index * 0.08} key={item.id}>
          <span className="timeline-marker" aria-hidden="true" />
          <div className="timeline-date">
            <Calendar size={12} strokeWidth={1.5} aria-hidden="true" />
            <span>{formatRange(item.start_date, item.end_date)}</span>
          </div>
          <div className="timeline-body">
            <p className="timeline-kind">{item.employment_type ?? "Experience"}</p>
            <h3>{item.position}</h3>
            <p className="timeline-company">
              {item.logo_url ? (
                <Image src={item.logo_url} width={28} height={28} sizes="28px" alt={`${item.company} logo`} />
              ) : (
                <IconBadge icon={BriefcaseBusiness} size={15} tone="accent" />
              )}
              <span>{item.company}</span>
            </p>
            {item.description ? <p className="timeline-description">{item.description}</p> : null}
            {item.responsibilities.length ? (
              <ul>
                {item.responsibilities.map((responsibility) => (
                  <li key={responsibility}>{responsibility}</li>
                ))}
              </ul>
            ) : null}
            <div className="tag-row">
              {item.technologies.map((technology) => (
                <TechChip key={technology} name={technology} />
              ))}
            </div>
          </div>
        </Reveal>
      ))}
    </div>
  );
}

