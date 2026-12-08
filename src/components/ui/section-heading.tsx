"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { lineDrawVariants, VIEWPORT_ONCE, fadeUpVariants, getReducedMotionTransition } from "@/lib/motion";
import { useHydratedReducedMotion } from "@/lib/use-reduced-motion";

export function SectionHeading({
  eyebrow,
  title,
  accent,
  description,
  icon,
}: {
  eyebrow: string;
  title: string;
  accent?: string;
  description?: string;
  icon?: ReactNode;
}) {
  const reduceMotion = useHydratedReducedMotion();

  return (
    <motion.div
      className="section-headline"
      initial={reduceMotion ? false : "hidden"}
      whileInView="visible"
      viewport={VIEWPORT_ONCE}
      variants={fadeUpVariants}
      transition={getReducedMotionTransition(reduceMotion)}
    >
      <p className="eyebrow">
        <motion.span
          className="eyebrow-line"
          style={{ transformOrigin: "left center" }}
          variants={reduceMotion ? undefined : lineDrawVariants}
        />
        {icon ? <span className="eyebrow-icon" aria-hidden="true">{icon}</span> : null}
        <span>{eyebrow}</span>
      </p>
      <div className="headline-row">
        <h2>
          {title} {accent ? <span>{accent}</span> : null}
        </h2>
        {description ? <p>{description}</p> : null}
      </div>
    </motion.div>
  );
}

