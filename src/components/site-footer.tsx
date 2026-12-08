"use client";

import { ArrowUp, ArrowUpRight, BriefcaseBusiness, Code2, Mail } from "lucide-react";
import Link from "next/link";
import type { SocialLinkItem } from "@/lib/content";

export function SiteFooter({
  name,
  email,
  socialLinks,
}: {
  name: string;
  email: string;
  socialLinks: SocialLinkItem[];
}) {
  function scrollToTop() {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  }

  return (
    <footer className="site-footer container">
      <div className="footer-brand-col">
        <Link className="footer-monogram" href="/">
          M<span>.</span>
        </Link>
        <p>Thoughtfully built by {name}.</p>
      </div>

      <nav className="footer-nav" aria-label="Footer navigation">
        <Link href="/projects">Projects</Link>
        <Link href="/experience">Experience</Link>
        <Link href="/skills">Skills</Link>
        <Link href="/about">About</Link>
        <Link href="/resume">Resume</Link>
        <Link href="/contact">Contact</Link>
      </nav>

      <div className="footer-social">
        {email ? (
          <a href={`mailto:${email}`} aria-label={`Email ${name}`}>
            <Mail size={15} strokeWidth={1.5} aria-hidden="true" />
          </a>
        ) : null}
        {socialLinks.map((item) => (
          <a
            key={item.id}
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={item.label}
          >
            {item.label.toLowerCase().includes("github") ? (
              <Code2 size={15} strokeWidth={1.5} aria-hidden="true" />
            ) : (
              <BriefcaseBusiness size={15} strokeWidth={1.5} aria-hidden="true" />
            )}
            <ArrowUpRight size={11} strokeWidth={1.5} aria-hidden="true" />
          </a>
        ))}
      </div>

      <div className="footer-meta">
        <button type="button" className="footer-top-btn" onClick={scrollToTop} aria-label="Back to top">
          <span>Back to top</span>
          <ArrowUp size={14} strokeWidth={1.5} aria-hidden="true" />
        </button>
        <span>© {new Date().getFullYear()}</span>
      </div>
    </footer>
  );
}

