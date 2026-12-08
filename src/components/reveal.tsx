"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { DURATION, EASE_OUT, VIEWPORT_ONCE } from "@/lib/motion";
import { useHydratedReducedMotion } from "@/lib/use-reduced-motion";

export function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const reduceMotion = useHydratedReducedMotion();

  return (
    <motion.div
      className={className ? `motion-reveal ${className}` : "motion-reveal"}
      initial={reduceMotion ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT_ONCE}
      transition={reduceMotion ? { duration: 0.01 } : { duration: DURATION.base, delay, ease: EASE_OUT }}
    >
      {children}
    </motion.div>
  );
}
