"use client";

import { motion, useMotionValueEvent, useScroll } from "framer-motion";
import {
  ArrowDownToLine,
  BriefcaseBusiness,
  FolderKanban,
  GraduationCap,
  Mail,
  Menu,
  Moon,
  Sun,
  Wrench,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ScrollProgress } from "@/components/motion/scroll-progress";
import { DURATION, EASE_OUT } from "@/lib/motion";
import { useHydratedReducedMotion } from "@/lib/use-reduced-motion";

const links = [
  { label: "Work", id: "work", route: "/projects", icon: FolderKanban },
  { label: "Experience", id: "experience", route: "/experience", icon: BriefcaseBusiness },
  { label: "Education", id: "education", route: "/about", icon: GraduationCap },
  { label: "Skills", id: "skills", route: "/skills", icon: Wrench },
  { label: "Contact", id: "contact", route: "/contact", icon: Mail },
];

export function FloatingNav() {
  const pathname = usePathname();
  const reduceMotion = useHydratedReducedMotion();
  const [scrollActive, setScrollActive] = useState("work");
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const { scrollY } = useScroll();

  const active =
    pathname === "/"
      ? scrollActive
      : links.find((item) => item.route !== "/" && pathname.startsWith(item.route))?.id ?? "";

  useMotionValueEvent(scrollY, "change", (latest) => {
    const previous = scrollY.getPrevious() ?? 0;
    if (open || latest < 80) {
      setHidden(false);
      return;
    }
    if (latest > previous + 10) setHidden(true);
    else if (latest < previous - 10) setHidden(false);
  });

  useEffect(() => {
    if (pathname !== "/") return;
    const sections = links.map(({ id }) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    if (!sections.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setScrollActive(visible.target.id);
      },
      { rootMargin: "-22% 0px -58% 0px", threshold: [0, 0.25, 0.5, 0.8] },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [pathname]);

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: light)");
    const resolveTheme = () => {
      const saved = localStorage.getItem("portfolio-theme");
      const resolved: "dark" | "light" =
        saved === "light" || saved === "dark" ? saved : media.matches ? "light" : "dark";
      document.documentElement.dataset.theme = resolved;
      setTheme(resolved);
    };
    const frame = window.requestAnimationFrame(resolveTheme);
    const onSystemChange = () => {
      if (!localStorage.getItem("portfolio-theme")) resolveTheme();
    };
    media.addEventListener("change", onSystemChange);
    return () => {
      window.cancelAnimationFrame(frame);
      media.removeEventListener("change", onSystemChange);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  function toggleTheme() {
    const next: "dark" | "light" = theme === "light" ? "dark" : "light";
    setTheme(next);
    document.documentElement.dataset.theme = next;
    localStorage.setItem("portfolio-theme", next);
  }

  const target = (item: (typeof links)[number]) => (pathname === "/" ? `#${item.id}` : item.route);

  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      <ScrollProgress />
      <motion.header
        className="nav-wrap"
        initial={false}
        animate={reduceMotion ? undefined : { y: hidden ? -92 : 0, opacity: hidden ? 0 : 1 }}
        transition={{ duration: DURATION.fast, ease: EASE_OUT }}
        onFocusCapture={() => setHidden(false)}
      >
        <nav className="floating-nav" aria-label="Main navigation">
          <Link href="/" className="nav-brand" aria-label="Monish Tembhurne home">
            M<span>.</span>
          </Link>
          <div className={`nav-links ${open ? "nav-links-open" : ""}`}>
            {links.map((item) => {
              const Icon = item.icon;
              const isActive = active === item.id;
              return (
                <a
                  key={item.id}
                  href={target(item)}
                  className={isActive ? "nav-active" : ""}
                  aria-current={isActive ? "page" : undefined}
                  onClick={() => setOpen(false)}
                >
                  {isActive && !reduceMotion ? (
                    <motion.span
                      layoutId="nav-active-pill"
                      className="nav-active-pill"
                      transition={{ duration: DURATION.fast, ease: EASE_OUT }}
                    />
                  ) : null}
                  <Icon size={14} strokeWidth={1.5} aria-hidden="true" />
                  <span>{item.label}</span>
                </a>
              );
            })}
            <Link href="/resume" className="nav-resume-mobile" onClick={() => setOpen(false)}>
              <ArrowDownToLine size={14} strokeWidth={1.5} aria-hidden="true" />
              <span>Resume</span>
            </Link>
          </div>
          <span className="nav-divider" aria-hidden="true" />
          <Link href="/resume" className="nav-resume-btn">
            <ArrowDownToLine size={14} strokeWidth={1.5} aria-hidden="true" />
            <span>Resume</span>
          </Link>
          <button
            type="button"
            className="theme-toggle"
            aria-label={`Switch to ${theme === "light" ? "dark" : "light"} theme`}
            onClick={toggleTheme}
          >
            {theme === "light" ? (
              <Moon size={18} strokeWidth={1.5} aria-hidden="true" />
            ) : (
              <Sun size={18} strokeWidth={1.5} aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            className="mobile-menu-toggle"
            aria-label={open ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={open}
            onClick={() => setOpen((prev) => !prev)}
          >
            {open ? (
              <X size={20} strokeWidth={1.5} aria-hidden="true" />
            ) : (
              <Menu size={20} strokeWidth={1.5} aria-hidden="true" />
            )}
          </button>
        </nav>
      </motion.header>
    </>
  );
}
