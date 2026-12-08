"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type TouchEvent } from "react";
import { createPortal } from "react-dom";
import { DURATION, EASE_OUT } from "@/lib/motion";
import { useHydratedReducedMotion } from "@/lib/use-reduced-motion";

export type GalleryImage = {
  id: string;
  url: string;
  caption: string | null;
  alt_text: string;
};

export function ProjectGallery({
  images,
  projectTitle,
  unoptimized = false,
}: {
  images: GalleryImage[];
  projectTitle: string;
  unoptimized?: boolean;
}) {
  const reduceMotion = useHydratedReducedMotion();
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const touchStartX = useRef<number | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const close = useCallback(() => setActiveIndex(null), []);
  const prev = useCallback(
    () => setActiveIndex((idx) => (idx === null ? null : (idx - 1 + images.length) % images.length)),
    [images.length],
  );
  const next = useCallback(
    () => setActiveIndex((idx) => (idx === null ? null : (idx + 1) % images.length)),
    [images.length],
  );

  useEffect(() => {
    if (activeIndex === null) return;
    closeButtonRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
      else if (event.key === "ArrowLeft") prev();
      else if (event.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, close, next, prev]);

  if (!images.length) return null;

  const active = activeIndex !== null ? images[activeIndex] : null;

  function onTouchStart(event: TouchEvent<HTMLDivElement>) {
    touchStartX.current = event.changedTouches[0]?.clientX ?? null;
  }

  function onTouchEnd(event: TouchEvent<HTMLDivElement>) {
    if (touchStartX.current === null) return;
    const delta = event.changedTouches[0].clientX - touchStartX.current;
    if (delta > 50) prev();
    else if (delta < -50) next();
    touchStartX.current = null;
  }

  return (
    <>
      <div className="detail-gallery">
        {images.map((image, index) => {
          const alt = image.alt_text || image.caption || `${projectTitle} screenshot ${index + 1}`;
          return (
            <figure key={image.id} className="detail-gallery-item">
              <button
                type="button"
                className="gallery-trigger"
                onClick={() => setActiveIndex(index)}
                aria-label={`Open full-size preview for ${alt}`}
              >
                <Image
                  src={image.url}
                  alt={alt}
                  width={1200}
                  height={800}
                  sizes="(max-width: 700px) 100vw, 50vw"
                  unoptimized={unoptimized}
                />
                <span className="gallery-expand-badge" aria-hidden="true">
                  <Expand size={14} strokeWidth={1.5} />
                </span>
              </button>
              {image.caption ? <figcaption>{image.caption}</figcaption> : null}
            </figure>
          );
        })}
      </div>

      {typeof document !== "undefined"
        ? createPortal(
            <AnimatePresence>
              {active && activeIndex !== null ? (
                <motion.div
                  className="lightbox-backdrop"
                  role="dialog"
                  aria-modal="true"
                  aria-label={`${projectTitle} screenshot viewer (${activeIndex + 1} of ${images.length})`}
                  initial={reduceMotion ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={reduceMotion ? undefined : { opacity: 0 }}
                  transition={{ duration: DURATION.fast, ease: EASE_OUT }}
                  onClick={close}
                  onTouchStart={onTouchStart}
                  onTouchEnd={onTouchEnd}
                >
                  <div className="lightbox-inner" onClick={(event) => event.stopPropagation()}>
                    <div className="lightbox-toolbar">
                      <span className="lightbox-counter">
                        {activeIndex + 1} / {images.length}
                      </span>
                      <button
                        ref={closeButtonRef}
                        type="button"
                        className="lightbox-btn"
                        onClick={close}
                        aria-label="Close image preview"
                      >
                        <X size={20} strokeWidth={1.5} aria-hidden="true" />
                      </button>
                    </div>

                    <div className="lightbox-stage">
                      {images.length > 1 ? (
                        <button type="button" className="lightbox-nav lightbox-prev" onClick={prev} aria-label="Previous screenshot">
                          <ChevronLeft size={22} strokeWidth={1.5} aria-hidden="true" />
                        </button>
                      ) : null}

                      <Image
                        src={active.url}
                        alt={active.alt_text || active.caption || `${projectTitle} screenshot ${activeIndex + 1}`}
                        width={1600}
                        height={1000}
                        sizes="95vw"
                        unoptimized={unoptimized}
                      />

                      {images.length > 1 ? (
                        <button type="button" className="lightbox-nav lightbox-next" onClick={next} aria-label="Next screenshot">
                          <ChevronRight size={22} strokeWidth={1.5} aria-hidden="true" />
                        </button>
                      ) : null}
                    </div>

                    {active.caption || active.alt_text ? (
                      <p className="lightbox-caption">{active.caption || active.alt_text}</p>
                    ) : null}
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>,
            document.body,
          )
        : null}
    </>
  );
}

