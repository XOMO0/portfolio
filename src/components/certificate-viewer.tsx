"use client";

import { Download, ExternalLink, Eye, FileText, RotateCcw, X, ZoomIn, ZoomOut } from "lucide-react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

export type PreviewableCertificate = {
  title: string;
  subtitle?: string | null;
  file: string;
  previewImage?: string | null;
};

export function CertificatePreviewModal({
  item,
  onClose,
}: {
  item: PreviewableCertificate | null;
  onClose: () => void;
}) {
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    if (!item) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [item, onClose]);

  if (!item || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="cert-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cert-modal-title"
      onClick={onClose}
    >
      <div className="cert-modal-panel" onClick={(e) => e.stopPropagation()}>
        <header className="cert-modal-header">
          <div className="cert-modal-title-wrap">
            <FileText size={16} strokeWidth={1.5} aria-hidden="true" />
            <div>
              <h2 id="cert-modal-title">{item.title}</h2>
              {item.subtitle ? <p>{item.subtitle}</p> : null}
            </div>
          </div>
          <div className="cert-modal-actions">
            {item.previewImage ? (
              <div className="cert-zoom-group" aria-label="Preview zoom controls">
                <button
                  type="button"
                  className="cert-btn cert-btn-ghost"
                  onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.25).toFixed(2))))}
                  aria-label="Zoom out"
                >
                  <ZoomOut size={13} strokeWidth={1.5} aria-hidden="true" />
                </button>
                <span className="cert-zoom-value">{Math.round(zoom * 100)}%</span>
                <button
                  type="button"
                  className="cert-btn cert-btn-ghost"
                  onClick={() => setZoom((z) => Math.min(2, Number((z + 0.25).toFixed(2))))}
                  aria-label="Zoom in"
                >
                  <ZoomIn size={13} strokeWidth={1.5} aria-hidden="true" />
                </button>
                {zoom !== 1 ? (
                  <button
                    type="button"
                    className="cert-btn cert-btn-ghost"
                    onClick={() => setZoom(1)}
                    aria-label="Reset zoom"
                  >
                    <RotateCcw size={12} strokeWidth={1.5} aria-hidden="true" />
                  </button>
                ) : null}
              </div>
            ) : null}
            <a
              href={item.file}
              target="_blank"
              rel="noopener noreferrer"
              className="cert-btn cert-btn-ghost"
            >
              <ExternalLink size={13} strokeWidth={1.5} aria-hidden="true" />
              <span>Open PDF</span>
            </a>
            <a href={item.file} download className="cert-btn cert-btn-primary">
              <Download size={13} strokeWidth={1.5} aria-hidden="true" />
              <span>Download</span>
            </a>
            <button
              type="button"
              className="cert-modal-close"
              onClick={onClose}
              aria-label="Close certificate preview"
            >
              <X size={16} strokeWidth={1.5} aria-hidden="true" />
            </button>
          </div>
        </header>
        <div className="cert-modal-body">
          {item.previewImage ? (
            <div className="cert-modal-stage">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.previewImage}
                alt={`${item.title} preview`}
                className="cert-modal-image"
                style={{ maxWidth: zoom === 1 ? "100%" : "none", width: zoom === 1 ? "auto" : `${Math.round(zoom * 900)}px` }}
              />
            </div>
          ) : (
            <iframe
              src={item.file}
              title={item.title}
              className="cert-modal-frame"
            />
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}

export function CertificateDocLinks({
  documents,
  subtitle,
}: {
  documents: Array<{ title: string; kind?: string; file: string; previewImage?: string | null }>;
  subtitle?: string;
}) {
  const [active, setActive] = useState<PreviewableCertificate | null>(null);

  if (!documents.length) return null;

  return (
    <div className="cert-doc-list" aria-label="Verified credentials and letters">
      {documents.map((doc) => (
        <div className="cert-doc-pill" key={`${doc.title}-${doc.file}`}>
          <div className="cert-doc-pill-info">
            <FileText size={13} strokeWidth={1.5} aria-hidden="true" />
            <span>{doc.title}</span>
          </div>
          <div className="cert-doc-pill-actions">
            <button
              type="button"
              className="cert-btn cert-btn-ghost"
              onClick={() =>
                setActive({
                  title: doc.title,
                  subtitle: subtitle ?? doc.kind ?? null,
                  file: doc.file,
                  previewImage: doc.previewImage ?? null,
                })
              }
            >
              <Eye size={12} strokeWidth={1.5} aria-hidden="true" />
              <span>View</span>
            </button>
            <a href={doc.file} download className="cert-btn cert-btn-ghost" aria-label={`Download ${doc.title}`}>
              <Download size={12} strokeWidth={1.5} aria-hidden="true" />
              <span>PDF</span>
            </a>
          </div>
        </div>
      ))}
      <CertificatePreviewModal key={active?.file ?? "closed"} item={active} onClose={() => setActive(null)} />
    </div>
  );
}
