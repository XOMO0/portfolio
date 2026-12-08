"use client";

import { Download, ExternalLink, Eye, FileText, X } from "lucide-react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

export type PreviewableCertificate = {
  title: string;
  subtitle?: string | null;
  file: string;
};

export function CertificatePreviewModal({
  item,
  onClose,
}: {
  item: PreviewableCertificate | null;
  onClose: () => void;
}) {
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
            <a
              href={item.file}
              target="_blank"
              rel="noopener noreferrer"
              className="cert-btn cert-btn-ghost"
            >
              <ExternalLink size={13} strokeWidth={1.5} aria-hidden="true" />
              <span>Open</span>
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
          <iframe
            src={item.file}
            title={item.title}
            className="cert-modal-frame"
          />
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
  documents: Array<{ title: string; kind?: string; file: string }>;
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
      <CertificatePreviewModal item={active} onClose={() => setActive(null)} />
    </div>
  );
}

