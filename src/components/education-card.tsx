import { GraduationCap } from "lucide-react";
import Image from "next/image";
import { CertificateDocLinks } from "@/components/certificate-viewer";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { IconBadge } from "@/components/ui/icon-badge";
import type { EducationItem } from "@/lib/content";

export function EducationCard({
  item,
  className = "",
  headingAs = "h3",
  linkLabel = "Degree Certificate",
}: {
  item: EducationItem;
  className?: string;
  headingAs?: "h2" | "h3";
  linkLabel?: string;
}) {
  const Heading = headingAs;

  return (
    <Card className={`education-card ${className}`.trim()}>
      <div className="education-card-head">
        {item.logo ? (
          <span className="edu-college-logo">
            <Image
              src={item.logo.src}
              width={item.logo.width}
              height={item.logo.height}
              sizes="52px"
              unoptimized={item.logo.src.endsWith(".svg")}
              alt={item.logo.alt}
            />
          </span>
        ) : (
          <IconBadge icon={GraduationCap} size={17} tone="accent" />
        )}
        <div className="education-card-head-body">
          <Heading>
            {item.degree}
            {item.specialization ? ` · ${item.specialization}` : ""}
          </Heading>
          <p className="edu-institution-row">
            <span>{item.institution}</span>
            {item.countryFlag ? (
              <Image
                src={item.countryFlag.src}
                width={item.countryFlag.width}
                height={item.countryFlag.height}
                sizes="18px"
                unoptimized={item.countryFlag.src.endsWith(".svg")}
                alt={item.countryFlag.alt}
                className="location-flag"
              />
            ) : null}
          </p>
        </div>
        {item.endYear ? <Badge variant="outline">{item.endYear}</Badge> : null}
      </div>
      {item.grade ? <p className="edu-highlight">Grade: {item.grade}</p> : null}
      {item.highlights ? <p className="edu-desc">{item.highlights}</p> : null}
      {item.certificate ? (
        <CertificateDocLinks
          subtitle={[item.institution, item.endYear].filter(Boolean).join(" · ")}
          documents={[
            {
              title: linkLabel,
              kind: "Degree Certificate",
              file: item.certificate,
              previewImage: item.previewImage ?? null,
            },
          ]}
        />
      ) : null}
    </Card>
  );
}

