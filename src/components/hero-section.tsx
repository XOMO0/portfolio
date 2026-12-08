"use client";

import { motion } from "framer-motion";
import { ArrowDown, ArrowRight, ArrowUpRight, BriefcaseBusiness, Code2, FileText, MapPin, Sparkles } from "lucide-react";
import { useRef, type MouseEvent } from "react";
import { MarkdownContent } from "@/components/markdown-content";
import { MaskTextReveal, RotatingRole } from "@/components/motion/animated-text";
import { Magnetic } from "@/components/motion/magnetic";
import { ButtonLink } from "@/components/ui/button";
import { DURATION, EASE_OUT } from "@/lib/motion";
import type { SocialLinkItem } from "@/lib/content";
import { useFinePointer } from "@/lib/use-fine-pointer";
import { useHydratedReducedMotion } from "@/lib/use-reduced-motion";

export function HeroSection({
  name,
  location,
  headline,
  summary,
  resumeUrl,
  socialLinks,
}: {
  name: string;
  location: string;
  headline: string;
  summary: string;
  resumeUrl: string | null;
  socialLinks: SocialLinkItem[];
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const reduceMotion = useHydratedReducedMotion();
  const finePointer = useFinePointer();

  function handleMouseMove(event: MouseEvent<HTMLElement>) {
    if (reduceMotion || !finePointer || !sectionRef.current) return;
    const rect = sectionRef.current.getBoundingClientRect();
    sectionRef.current.style.setProperty("--spot-x", `${event.clientX - rect.left}px`);
    sectionRef.current.style.setProperty("--spot-y", `${event.clientY - rect.top}px`);
  }

  const parsedRoles = headline
    .split("|")
    .map((part) => part.trim())
    .filter(Boolean);
  const roles =
    parsedRoles.length > 1
      ? parsedRoles
      : [...parsedRoles, "AI Developer", "Computer Vision Engineer", "Software Builder"].slice(0, 4);

  const firstName = name.split(" ")[0] || "Monish";

  return (
    <section
      ref={sectionRef}
      className="hero-section"
      id="home"
      onMouseMove={handleMouseMove}
    >
      <div className="hero-grid-bg" aria-hidden="true" />
      <div className="hero-spotlight" aria-hidden="true" />
      <div className="hero-glow hero-glow-purple" aria-hidden="true" />
      <div className="hero-glow hero-glow-blue" aria-hidden="true" />

      <div className="hero-content">
        <motion.p
          className="eyebrow"
          initial={reduceMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: DURATION.base, ease: EASE_OUT }}
        >
          <span className="eyebrow-line" aria-hidden="true" />
          <MapPin size={13} strokeWidth={1.5} aria-hidden="true" />
          <span>{location || "Pune, India"}</span>
          <span className="hero-availability">
            <Sparkles size={12} strokeWidth={1.5} aria-hidden="true" />
            Available for impactful work
          </span>
        </motion.p>

        <MaskTextReveal
          text={`Hey, I'm ${firstName}.`}
          accentWord={`${firstName}.`}
          className="hero-headline"
          as="h1"
        />

        <div className="hero-role-row">
          <RotatingRole roles={roles} />
        </div>

        <motion.div
          className="hero-intro"
          initial={reduceMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: DURATION.base, delay: 0.16, ease: EASE_OUT }}
        >
          <MarkdownContent content={summary} />
        </motion.div>

        <motion.div
          className="hero-actions"
          initial={reduceMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: DURATION.base, delay: 0.24, ease: EASE_OUT }}
        >
          <Magnetic>
            <ButtonLink href="#projects" variant="primary" size="lg" className="btn-arrow-slide">
              <span>View my work</span>
              <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" />
            </ButtonLink>
          </Magnetic>
          <Magnetic strength={0.14}>
            <ButtonLink href="#contact" variant="secondary" size="lg">
              <span>Get in touch</span>
            </ButtonLink>
          </Magnetic>
          {resumeUrl ? (
            <ButtonLink href={resumeUrl} variant="ghost" size="lg" external>
              <FileText size={16} strokeWidth={1.5} aria-hidden="true" />
              <span>Resume</span>
              <ArrowUpRight size={14} strokeWidth={1.5} aria-hidden="true" />
            </ButtonLink>
          ) : null}
        </motion.div>

        <motion.div
          className="hero-links"
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: DURATION.base, delay: 0.32, ease: EASE_OUT }}
        >
          {socialLinks.map((item) => (
            <a href={item.url} target="_blank" rel="noopener noreferrer" key={item.id} className="ui-link-underline">
              {item.label.toLowerCase().includes("github") ? (
                <Code2 size={16} strokeWidth={1.5} aria-hidden="true" />
              ) : (
                <BriefcaseBusiness size={16} strokeWidth={1.5} aria-hidden="true" />
              )}
              <span>{item.label}</span>
              <ArrowUpRight size={12} strokeWidth={1.5} aria-hidden="true" />
            </a>
          ))}
        </motion.div>
      </div>

      <a className="hero-scroll" href="#projects">
        <span aria-hidden="true">
          <ArrowDown size={15} strokeWidth={1.5} />
        </span>
        Scroll to explore
      </a>
    </section>
  );
}
