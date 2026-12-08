"use client";

import { motion } from "framer-motion";
import {
  ArrowDownToLine,
  ArrowRight,
  BriefcaseBusiness,
  Code2,
  GraduationCap,
  Mail,
  MapPin,
} from "lucide-react";
import Image from "next/image";
import { MaskTextReveal, RotatingRole } from "@/components/motion/animated-text";
import { ButtonLink } from "@/components/ui/button";
import type { ImageAsset, SocialLinkItem } from "@/lib/content";
import { DURATION, EASE_OUT } from "@/lib/motion";
import { useHydratedReducedMotion } from "@/lib/use-reduced-motion";

export function HeroSection({
  name,
  location,
  headline,
  summary,
  resumeUrl,
  socialLinks,
  email,
  degreeLabel,
  internshipCount,
  topTech,
  photo,
}: {
  name: string;
  location: string;
  headline: string;
  summary: string;
  resumeUrl: string | null;
  socialLinks: SocialLinkItem[];
  email: string;
  degreeLabel: string | null;
  internshipCount: number;
  topTech: string[];
  photo?: ImageAsset | null;
}) {
  const reduceMotion = useHydratedReducedMotion();

  const parsedRoles = headline
    .split("|")
    .map((part) => part.trim())
    .filter(Boolean);
  const roles =
    parsedRoles.length > 1
      ? parsedRoles
      : [...parsedRoles, "AI Developer", "Data Scientist", "Software Developer"].slice(0, 3);

  const quickFacts = [
    location ? { icon: MapPin, text: location } : null,
    degreeLabel ? { icon: GraduationCap, text: degreeLabel } : null,
    internshipCount > 0 ? { icon: BriefcaseBusiness, text: `${internshipCount} Internships` } : null,
    topTech.length ? { icon: Code2, text: topTech.slice(0, 3).join(" · ") } : null,
  ].filter(Boolean) as Array<{ icon: typeof MapPin; text: string }>;

  return (
    <section className="hero-section" id="home">
      <div className="hero-grid-bg" aria-hidden="true" />
      <div className="hero-glow hero-glow-purple" aria-hidden="true" />
      <div className="hero-glow hero-glow-blue" aria-hidden="true" />

      <div className={`hero-layout ${photo ? "hero-layout-split" : ""}`}>
        <div className="hero-content">
          <MaskTextReveal
            text={name}
            accentWord={name.split(" ")[1] ?? name}
            className="hero-headline"
            as="h1"
          />

          <div className="hero-role-row">
            <RotatingRole roles={roles} />
          </div>

          <motion.p
            className="hero-intro"
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: DURATION.base, delay: 0.12, ease: EASE_OUT }}
          >
            {summary}
          </motion.p>

          <motion.div
            className="hero-quick-facts"
            initial={reduceMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: DURATION.base, delay: 0.18, ease: EASE_OUT }}
          >
            {quickFacts.map((fact) => {
              const Icon = fact.icon;
              return (
                <span key={fact.text} className="ui-tech-chip">
                  <Icon size={13} strokeWidth={1.5} aria-hidden="true" />
                  <span>{fact.text}</span>
                </span>
              );
            })}
          </motion.div>

          <motion.div
            className="hero-actions"
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: DURATION.base, delay: 0.22, ease: EASE_OUT }}
          >
            <ButtonLink href="#work" variant="primary" size="lg" className="btn-arrow-slide">
              <span>View my work</span>
              <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" />
            </ButtonLink>
            {resumeUrl ? (
              <ButtonLink href={resumeUrl} variant="secondary" size="lg">
                <ArrowDownToLine size={16} strokeWidth={1.5} aria-hidden="true" />
                <span>Download resume</span>
              </ButtonLink>
            ) : null}
            <ButtonLink href="#contact" variant="ghost" size="lg">
              <span>Contact me</span>
            </ButtonLink>
          </motion.div>

          <motion.div
            className="hero-links"
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: DURATION.base, delay: 0.28, ease: EASE_OUT }}
          >
            {email ? (
              <a href={`mailto:${email}`} className="ui-link-underline">
                <Mail size={15} strokeWidth={1.5} aria-hidden="true" />
                <span>{email}</span>
              </a>
            ) : null}
            {socialLinks.map((item) => (
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                key={item.id}
                className="ui-link-underline"
              >
                {item.label.toLowerCase().includes("github") ? (
                  <Code2 size={15} strokeWidth={1.5} aria-hidden="true" />
                ) : (
                  <BriefcaseBusiness size={15} strokeWidth={1.5} aria-hidden="true" />
                )}
                <span>{item.label}</span>
              </a>
            ))}
          </motion.div>
        </div>

        {photo ? (
          <div className="hero-photo-frame">
            <Image
              src={photo.src}
              alt={photo.alt}
              width={photo.width}
              height={photo.height}
              sizes="(max-width: 720px) 220px, 320px"
              priority
            />
          </div>
        ) : null}
      </div>
    </section>
  );
}
