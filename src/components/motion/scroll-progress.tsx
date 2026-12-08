"use client";

import { motion, useScroll, useSpring } from "framer-motion";
import { useHydratedReducedMotion } from "@/lib/use-reduced-motion";

export function ScrollProgress() {
  const reduceMotion = useHydratedReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 280, damping: 32, restDelta: 0.001 });

  if (reduceMotion) return null;

  return (
    <motion.div
      className="scroll-progress-bar"
      style={{ scaleX, transformOrigin: "0% 50%" }}
      aria-hidden="true"
    />
  );
}
