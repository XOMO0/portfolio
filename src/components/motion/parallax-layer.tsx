"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef, type ReactNode } from "react";
import { useFinePointer } from "@/lib/use-fine-pointer";
import { useHydratedReducedMotion } from "@/lib/use-reduced-motion";

export function ParallaxLayer({
  children,
  offset = 28,
  className = "",
}: {
  children: ReactNode;
  offset?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useHydratedReducedMotion();
  const finePointer = useFinePointer();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const y = useTransform(scrollYProgress, [0, 1], [-offset, offset]);

  return (
    <div ref={ref} className={className}>
      <motion.div style={reduceMotion || !finePointer ? undefined : { y }}>
        {children}
      </motion.div>
    </div>
  );
}
