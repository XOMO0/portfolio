import { revalidatePath, revalidateTag } from "next/cache";

export const CACHE_TAGS = {
  content: "portfolio-content",
  projects: "portfolio-projects",
  profile: "portfolio-profile",
  experience: "portfolio-experience",
  skills: "portfolio-skills",
  education: "portfolio-education",
  certifications: "portfolio-certifications",
  socialLinks: "portfolio-social-links",
  settings: "portfolio-settings",
  resume: "portfolio-resume",
} as const;

export function revalidatePublicPortfolio(
  paths: string[],
  tags: string[] = [CACHE_TAGS.content],
) {
  for (const tag of new Set([CACHE_TAGS.content, ...tags])) {
    revalidateTag(tag, { expire: 0 });
  }
  for (const path of new Set(paths)) {
    revalidatePath(path);
  }
}

