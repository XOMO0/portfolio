"use client";

import { Menu, Moon, Sun, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const links = [
  { label: "Home", id: "home" },
  { label: "Projects", id: "projects" },
  { label: "Experience", id: "experience" },
  { label: "Skills", id: "skills" },
  { label: "About", id: "about" },
  { label: "Contact", id: "contact" },
];

export function FloatingNav() {
  const pathname = usePathname();
  const [active, setActive] = useState("home");
  const [light, setLight] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const sections = links.map(({ id }) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    if (!sections.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: "-25% 0px -60% 0px", threshold: [0, 0.2, 0.5, 0.8] },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [pathname]);

  function toggleTheme() {
    const next = !light;
    setLight(next);
    document.documentElement.dataset.theme = next ? "light" : "dark";
    localStorage.setItem("portfolio-theme", next ? "light" : "dark");
  }

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      if (localStorage.getItem("portfolio-theme") === "light") {
        document.documentElement.dataset.theme = "light";
        setLight(true);
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const target = (id: string) => pathname === "/" ? `#${id}` : `/#${id}`;

  return (
    <header className="nav-wrap">
      <nav className="floating-nav" aria-label="Main navigation">
        <div className={`nav-links ${open ? "nav-links-open" : ""}`}>
          {links.map(({ label, id }) => (
            <a key={id} href={target(id)} className={active === id && pathname === "/" ? "nav-active" : ""} onClick={() => setOpen(false)}>
              {label}
            </a>
          ))}
        </div>
        <span className="nav-divider" />
        <button className="theme-toggle" aria-label={`Switch to ${light ? "dark" : "light"} theme`} onClick={toggleTheme}>
          {light ? <Moon size={19} /> : <Sun size={19} />}
        </button>
        <button className="mobile-menu-toggle" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </nav>
    </header>
  );
}
