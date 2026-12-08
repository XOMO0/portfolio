"use client";

import { Download, Eye, Globe } from "lucide-react";
import Image from "next/image";
import { useMemo, useState } from "react";
import { CertificatePreviewModal, type PreviewableCertificate } from "@/components/certificate-viewer";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { CertificationItem, ImageAsset } from "@/lib/content";

type LocationGroup = {
  location: string;
  countryFlag: ImageAsset | null;
  items: CertificationItem[];
};

export function CertificatesByLocation({
  certifications,
  showHeader = true,
}: {
  certifications: CertificationItem[];
  showHeader?: boolean;
}) {
  const [active, setActive] = useState<PreviewableCertificate | null>(null);

  const groups = useMemo<LocationGroup[]>(() => {
    const map = new Map<string, LocationGroup>();
    for (const cert of certifications) {
      const loc = cert.location?.trim() || "Online";
      const existing = map.get(loc);
      if (existing) {
        existing.items.push(cert);
        if (!existing.countryFlag && cert.countryFlag) existing.countryFlag = cert.countryFlag;
      } else {
        map.set(loc, {
          location: loc,
          countryFlag: cert.countryFlag ?? null,
          items: [cert],
        });
      }
    }
    return Array.from(map.values());
  }, [certifications]);

  if (!groups.length) return null;

  return (
    <div className="cert-locations-wrap">
      {showHeader ? (
        <div className="cert-locations-header">
          <span className="cert-locations-label">Certificates &amp; Credentials by Location</span>
          <span className="cert-locations-hint">Preview on-site or download PDF</span>
        </div>
      ) : null}

      <div className="cert-locations-stack">
        {groups.map((group) => (
          <div className="cert-location-group" key={group.location}>
            <div className="cert-location-title">
              {group.countryFlag ? (
                <Image
                  src={group.countryFlag.src}
                  width={group.countryFlag.width}
                  height={group.countryFlag.height}
                  sizes="18px"
                  unoptimized={group.countryFlag.src.endsWith(".svg")}
                  alt={group.countryFlag.alt}
                  className="location-flag"
                />
              ) : (
                <Globe size={13} strokeWidth={1.5} aria-hidden="true" />
              )}
              <strong>{group.location}</strong>
              <Badge variant="outline">{group.items.length}</Badge>
            </div>

            <div className="cert-badge-grid">
              {group.items.map((cert) => (
                <Card key={cert.id} className="cert-compact-card cert-credential-card">
                  <div className="cert-credential-head">
                    <strong>{cert.title}</strong>
                    {cert.kind ? <Badge variant="accent">{cert.kind}</Badge> : null}
                  </div>

                  <div className="cert-credential-foot">
                    <span className="cert-credential-meta">
                      {[cert.issuer, cert.year].filter(Boolean).join(" · ")}
                    </span>

                    {cert.certificate ? (
                      <div className="cert-credential-actions">
                        <button
                          type="button"
                          className="cert-btn cert-btn-ghost"
                          onClick={() =>
                            setActive({
                              title: cert.title,
                              subtitle: [cert.issuer, cert.location, cert.year].filter(Boolean).join(" · "),
                              file: cert.certificate!,
                              previewImage: cert.previewImage ?? null,
                            })
                          }
                        >
                          <Eye size={13} strokeWidth={1.5} aria-hidden="true" />
                          <span>View</span>
                        </button>
                        <a
                          href={cert.certificate}
                          download
                          className="cert-btn cert-btn-primary"
                          aria-label={`Download ${cert.title}`}
                        >
                          <Download size={13} strokeWidth={1.5} aria-hidden="true" />
                          <span>Download</span>
                        </a>
                      </div>
                    ) : cert.link ? (
                      <a
                        href={cert.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="cert-btn cert-btn-ghost"
                      >
                        Verify
                      </a>
                    ) : null}
                  </div>
                </Card>
              ))}
            </div>
          </div>
        ))}
      </div>

      <CertificatePreviewModal key={active?.file ?? "closed"} item={active} onClose={() => setActive(null)} />
    </div>
  );
}

