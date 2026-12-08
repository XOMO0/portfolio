"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, SkipForward } from "lucide-react";
import type { Walkthrough } from "@/lib/content";
import { DURATION, EASE_OUT } from "@/lib/motion";
import { getVideoEmbedUrl } from "@/lib/video";
import { useHydratedReducedMotion } from "@/lib/use-reduced-motion";

export function ProjectWalkthrough({
  title,
  steps,
  animationPreset = "fade",
}: {
  title: string;
  steps: Walkthrough["steps"];
  animationPreset?: "fade" | "slide" | "scale";
}) {
  const reduceMotion = useHydratedReducedMotion();
  const [active, setActive] = useState(0);
  const [skipped, setSkipped] = useState(false);
  if (!steps.length || skipped) return null;
  const step = steps[active];
  const navigate = (index: number) => {
    setActive(index);
    document.getElementById(`walkthrough-step-${steps[index].id}`)?.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "center",
    });
  };
  const embed = getVideoEmbedUrl(step.video_url ?? null);

  return (
    <section className="walkthrough-section" aria-labelledby="walkthrough-heading">
      <header className="walkthrough-head">
        <div>
          <p className="eyebrow">
            <span className="eyebrow-line" aria-hidden="true" />
            PROJECT WALKTHROUGH
          </p>
          <h2 id="walkthrough-heading">How it works</h2>
          <p>A guided look at the verified workflow for {title}.</p>
        </div>
        <button className="text-button" type="button" onClick={() => setSkipped(true)}>
          <SkipForward size={14} strokeWidth={1.5} aria-hidden="true" /> Skip walkthrough
        </button>
      </header>
      <div className="walkthrough-progress" aria-label={`Step ${active + 1} of ${steps.length}`}>
        {steps.map((item, index) => (
          <button
            key={item.id}
            type="button"
            className={index === active ? "walkthrough-dot active" : index < active ? "walkthrough-dot complete" : "walkthrough-dot"}
            onClick={() => setActive(index)}
            aria-label={`Go to step ${index + 1}: ${item.title}`}
          />
        ))}
      </div>
      <div className="walkthrough-layout">
        <nav className="walkthrough-steps" aria-label="Walkthrough steps">
          {steps.map((item, index) => (
            <button
              key={item.id}
              type="button"
              onClick={() => navigate(index)}
              className={index === active ? "walkthrough-step active" : "walkthrough-step"}
              aria-current={index === active ? "step" : undefined}
            >
              <span>{String(index + 1).padStart(2, "0")}</span>
              <strong>{item.title}</strong>
            </button>
          ))}
        </nav>
        <div className="walkthrough-story">
          {steps.map((item, index) => (
            <motion.article
              key={item.id}
              id={`walkthrough-step-${item.id}`}
              data-animation={animationPreset}
              className={index === active ? "walkthrough-current active" : "walkthrough-current"}
              initial={
                reduceMotion
                  ? false
                  : animationPreset === "slide"
                    ? { opacity: 0, y: 18 }
                    : animationPreset === "scale"
                      ? { opacity: 0, scale: 0.96 }
                      : { opacity: 0, y: 0 }
              }
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              onViewportEnter={() => setActive(index)}
              viewport={{ once: true, amount: 0.6, margin: "-12% 0px -12% 0px" }}
              transition={reduceMotion ? { duration: 0.01 } : { duration: DURATION.base, ease: EASE_OUT }}
            >
              <div className="walkthrough-current-copy">
                <p className="eyebrow">STEP {String(index + 1).padStart(2, "0")}</p>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
                <div className="walkthrough-controls">
                  <button type="button" className="ui-btn ui-btn-secondary ui-btn-sm" disabled={index === 0} onClick={() => navigate(index - 1)}>
                    <ArrowLeft size={14} strokeWidth={1.5} aria-hidden="true" /> Previous
                  </button>
                  <button type="button" className="ui-btn ui-btn-primary ui-btn-sm" disabled={index === steps.length - 1} onClick={() => navigate(index + 1)}>
                    Next <ArrowRight size={14} strokeWidth={1.5} aria-hidden="true" />
                  </button>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
        <div className="walkthrough-media" aria-live="polite">
          {embed ? (
            <div className="video-frame">
              <iframe
                src={embed}
                title={`${step.title} demonstration`}
                loading="lazy"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            </div>
          ) : step.media_url ? (
            <Image src={step.media_url} alt={`${title}: ${step.title}`} width={1000} height={620} sizes="(max-width: 700px) 100vw, 55vw" />
          ) : (
            <div className="walkthrough-media-empty">
              <span>{String(active + 1).padStart(2, "0")}</span>
              <p>{step.title}</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
