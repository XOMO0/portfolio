import { existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { getCertifications, getEducation, getExperience, getProfile, getProjects } from "../src/lib/content";

const PUBLIC_DIR = resolve(process.cwd(), "public");

function assertPublicAssetExists(assetPath: string, sourceLabel: string, missing: string[]) {
  const clean = assetPath.replace(/^\/+/, "");
  const fullPath = join(PUBLIC_DIR, clean);
  if (!existsSync(fullPath)) {
    missing.push(`${sourceLabel}: missing public/${clean}`);
  }
}

function main() {
  const missing: string[] = [];

  const profile = getProfile();
  if (profile.photo) assertPublicAssetExists(profile.photo.src, "content/profile.json (photo)", missing);
  if (profile.resumePdf) assertPublicAssetExists(profile.resumePdf, "content/profile.json (resumePdf)", missing);

  for (const exp of getExperience()) {
    if (exp.logo) assertPublicAssetExists(exp.logo.src, `content/experience.json (${exp.id}.logo)`, missing);
    if (exp.countryFlag) assertPublicAssetExists(exp.countryFlag.src, `content/experience.json (${exp.id}.countryFlag)`, missing);
    for (const doc of exp.documents) {
      assertPublicAssetExists(doc.file, `content/experience.json (${exp.id}.documents)`, missing);
      if (doc.previewImage) assertPublicAssetExists(doc.previewImage, `content/experience.json (${exp.id}.documents.previewImage)`, missing);
    }
  }

  for (const edu of getEducation()) {
    if (edu.logo) assertPublicAssetExists(edu.logo.src, `content/education.json (${edu.id}.logo)`, missing);
    if (edu.countryFlag) assertPublicAssetExists(edu.countryFlag.src, `content/education.json (${edu.id}.countryFlag)`, missing);
    if (edu.certificate) assertPublicAssetExists(edu.certificate, `content/education.json (${edu.id}.certificate)`, missing);
    if (edu.previewImage) assertPublicAssetExists(edu.previewImage, `content/education.json (${edu.id}.previewImage)`, missing);
  }

  for (const cert of getCertifications()) {
    if (cert.countryFlag) assertPublicAssetExists(cert.countryFlag.src, `content/certifications.json (${cert.id}.countryFlag)`, missing);
    if (cert.certificate) assertPublicAssetExists(cert.certificate, `content/certifications.json (${cert.id}.certificate)`, missing);
    if (cert.previewImage) assertPublicAssetExists(cert.previewImage, `content/certifications.json (${cert.id}.previewImage)`, missing);
  }

  for (const project of getProjects(true)) {
    if (project.cover) {
      assertPublicAssetExists(project.cover.src, `content/projects/${project.slug}.md (cover)`, missing);
    }
    for (const item of project.media) {
      assertPublicAssetExists(item.url, `content/projects/${project.slug}.md (gallery)`, missing);
    }
    if (project.architecture_diagram?.fallback_image) {
      assertPublicAssetExists(
        project.architecture_diagram.fallback_image.src,
        `content/projects/${project.slug}.md (architecture.fallbackImage)`,
        missing,
      );
    }
    if (project.walkthrough) {
      for (const step of project.walkthrough.steps) {
        if (step.media_url && step.media_url.startsWith("/")) {
          assertPublicAssetExists(step.media_url, `content/projects/${project.slug}.md (walkthrough.${step.id})`, missing);
        }
      }
    }
  }

  if (missing.length > 0) {
    console.error("Missing referenced content assets in public/:\n" + missing.map((m) => `  - ${m}`).join("\n"));
    process.exit(1);
  }

  console.log("Content schema and public asset check passed.");
}

main();

