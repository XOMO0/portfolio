"use client";

import { motion, useInView } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { DURATION, EASE_OUT, maskLineVariants } from "@/lib/motion";
import { useHydratedReducedMotion } from "@/lib/use-reduced-motion";

export function MaskTextReveal({
  text,
  accentWord,
  className = "",
  as = "h1",
}: {
  text: string;
  accentWord?: string;
  className?: string;
  as?: "h1" | "h2" | "p";
}) {
  const reduceMotion = useHydratedReducedMotion();
  const words = text.split(/\s+/).filter(Boolean);
  const Tag = as;

  if (reduceMotion) {
    return (
      <Tag className={className}>
        {words.map((word, index) => (
          <span key={`${word}-${index}`}>
            {index > 0 ? " " : ""}
            {accentWord && word.toLowerCase().includes(accentWord.toLowerCase()) ? (
              <span className="text-gradient">{word}</span>
            ) : (
              word
            )}
          </span>
        ))}
      </Tag>
    );
  }

  return (
    <Tag className={className} aria-label={text}>
      {words.map((word, index) => {
        const isAccent = accentWord && word.toLowerCase().includes(accentWord.toLowerCase());
        return (
          <span key={`${word}-${index}`} className="mask-word-clip" aria-hidden="true">
            <motion.span
              className={`mask-word-inner ${isAccent ? "text-gradient" : ""}`.trim()}
              variants={maskLineVariants}
              initial="hidden"
              animate="visible"
              transition={{ duration: DURATION.slow, delay: index * 0.06, ease: EASE_OUT }}
            >
              {word}
            </motion.span>
            {index < words.length - 1 ? "\u00A0" : ""}
          </span>
        );
      })}
    </Tag>
  );
}

export function RotatingRole({ roles }: { roles: string[] }) {
  const reduceMotion = useHydratedReducedMotion();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (reduceMotion || roles.length <= 1) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % roles.length);
    }, 3000);
    return () => window.clearInterval(timer);
  }, [reduceMotion, roles.length]);

  const activeIndex = reduceMotion ? -1 : index;

  return (
    <div className="rotating-role-wrap" aria-label={roles.join(" / ")}>
      {roles.map((role, roleIdx) => {
        const isActive = activeIndex === roleIdx;
        return (
          <span key={role} className="rotating-role-item">
            {roleIdx > 0 ? <span className="rotating-role-sep" aria-hidden="true">/</span> : null}
            <motion.span
              className={`rotating-role-text ${isActive ? "is-active" : ""}`.trim()}
              animate={reduceMotion ? undefined : { opacity: isActive ? 1 : 0.72 }}
              transition={{ duration: DURATION.fast, ease: EASE_OUT }}
            >
              {role}
            </motion.span>
          </span>
        );
      })}
    </div>
  );
}

export function AnimatedCounter({
  value,
  suffix = "",
  label,
}: {
  value: number;
  suffix?: string;
  label: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -30px 0px" });
  const reduceMotion = useHydratedReducedMotion();
  const [animatedValue, setAnimatedValue] = useState<number | null>(null);

  useEffect(() => {
    if (reduceMotion || !inView) return;
    let frame = 0;
    const duration = 800;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setAnimatedValue(Math.round(value * eased));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, reduceMotion, value]);

  const display = reduceMotion || !inView || animatedValue === null ? value : animatedValue;

  return (
    <div ref={ref} className="stat-counter-card">
      <strong className="stat-counter-value" aria-label={`${value}${suffix} ${label}`}>
        {display}
        {suffix}
      </strong>
      <span className="stat-counter-label">{label}</span>
    </div>
  );
}
