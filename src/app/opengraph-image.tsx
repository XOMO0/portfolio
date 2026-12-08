import { ImageResponse } from "next/og";
import { getSiteContent } from "@/lib/content";

export const dynamic = "force-static";
export const alt = "Monish Tembhurne Portfolio";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const { profile, siteDescription } = await getSiteContent();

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
          background: "linear-gradient(135deg, #07080d 0%, #121426 55%, #0c1828 100%)",
          color: "#f4f4f8",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "12px", fontSize: "20px", color: "#a894ff" }}>
          <span style={{ fontWeight: 700, color: "#f4f4f8" }}>MT.</span>
          <span>•</span>
          <span>{profile.location || "Pune, India"}</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div style={{ fontSize: "64px", fontWeight: 700, lineHeight: 1.05, letterSpacing: "-0.04em" }}>
            {profile.name}
          </div>
          <div style={{ fontSize: "30px", color: "#56c2ff", fontWeight: 600 }}>
            {profile.headline}
          </div>
          <div style={{ fontSize: "22px", color: "#c3c5d4", maxWidth: "900px", lineHeight: 1.45 }}>
            {siteDescription}
          </div>
        </div>

        <div style={{ display: "flex", fontSize: "18px", color: "#9194a8" }}>
          Data Science • AI Engineering • Computer Vision • Practical Software
        </div>
      </div>
    ),
    { ...size },
  );
}

