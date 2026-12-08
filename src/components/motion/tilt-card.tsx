"use client";

import { motion, useMotionValue, useSpring } from "framer-motion";
import { useRef, type MouseEvent, type ReactNode } from "react";
import { useFinePointer } from "@/lib/use-fine-pointer";
import { useHydratedReducedMotion } from "@/lib/use-reduced-motion";

export function TiltCard({
  children,
  className = "",
  maxTilt = 4,
}: {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useHydratedReducedMotion();
  const enabled = useFinePointer();

  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);
  const springRx = useSpring(rotateX, { stiffness: 240, damping: 22 });
  const springRy = useSpring(rotateY, { stiffness: 240, damping: 22 });

  function handleMove(event: MouseEvent<HTMLDivElement>) {
    if (!enabled || reduceMotion || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    rotateX.set(-py * maxTilt * 2);
    rotateY.set(px * maxTilt * 2);
    ref.current.style.setProperty("--mx", `${event.clientX - rect.left}px`);
    ref.current.style.setProperty("--my", `${event.clientY - rect.top}px`);
  }

  function handleLeave() {
    rotateX.set(0);
    rotateY.set(0);
  }

  return (
    <motion.div
      ref={ref}
      className={`ui-tilt-card ${className}`.trim()}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={
        enabled && !reduceMotion
          ? { rotateX: springRx, rotateY: springRy, transformPerspective: 1000 }
          : undefined
      }
    >
      {children}
    </motion.div>
  );
}
