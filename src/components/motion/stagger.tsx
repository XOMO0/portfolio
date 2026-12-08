"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { staggerContainerVariants, staggerItemVariants, VIEWPORT_ONCE } from "@/lib/motion";
import { useHydratedReducedMotion } from "@/lib/use-reduced-motion";

export function Stagger({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const reduceMotion = useHydratedReducedMotion();

  return (
    <motion.div
      className={className}
      initial={reduceMotion ? false : "hidden"}
      whileInView="visible"
      viewport={VIEWPORT_ONCE}
      variants={reduceMotion ? undefined : staggerContainerVariants}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const reduceMotion = useHydratedReducedMotion();

  return (
    <motion.div
      className={className}
      variants={reduceMotion ? undefined : staggerItemVariants}
    >
      {children}
    </motion.div>
  );
}

