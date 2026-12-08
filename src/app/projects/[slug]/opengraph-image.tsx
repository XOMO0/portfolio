import { ImageResponse } from "next/og";
import { getProfile, getProject, getProjects } from "@/lib/content";

export const alt = "Project Case Study";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export async function generateStaticParams() {
  return getProjects().map((project) => ({ slug: project.slug }));
}

export default async function ProjectOpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const profile = getProfile();
  const project = getProject(slug);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: "linear-gradient(135deg, #07080d 0%, #151226 60%, #0d1a26 100%)",
          color: "#f4f4f8",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: "20px", color: "#a894ff" }}>
          <span>{project?.category ?? "Case Study"}</span>
          <span style={{ color: "#9194a8" }}>{profile.name}</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div style={{ fontSize: "58px", fontWeight: 700, lineHeight: 1.08, letterSpacing: "-0.04em" }}>
            {project?.title ?? "Portfolio Project"}
          </div>
          <div style={{ fontSize: "24px", color: "#c3c5d4", maxWidth: "920px", lineHeight: 1.45 }}>
            {project?.outcome ?? profile.headline}
          </div>
        </div>

        <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
          {(project?.technologies ?? []).slice(0, 5).map((tech) => (
            <span
              key={tech}
              style={{
                padding: "8px 16px",
                borderRadius: "8px",
                border: "1px solid rgba(168,148,255,0.35)",
                background: "rgba(139,116,255,0.14)",
                color: "#e6e2ff",
                fontSize: "18px",
              }}
            >
              {tech}
            </span>
          ))}
        </div>
      </div>
    ),
    { ...size },
  );
}
