import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import type { z } from "zod";
import {
  certificationListSchema,
  educationListSchema,
  experienceListSchema,
  profileSchema,
  projectFrontmatterSchema,
  skillsListSchema,
} from "@/lib/content-schema";
import { parseFrontmatter } from "@/lib/frontmatter";

export type ImageAsset = {
  src: string;
  width: number;
  height: number;
  alt: string;
  caption?: string;
};

export type SocialLinkItem = { id: string; label: string; url: string };

export type ProfileData = Omit<z.infer<typeof profileSchema>, "socialLinks"> & {
  socialLinks: SocialLinkItem[];
  resume_url: string;
};

export type ExperienceItem = z.infer<typeof experienceListSchema>[number];
export type EducationItem = z.infer<typeof educationListSchema>[number];
export type CertificationItem = z.infer<typeof certificationListSchema>[number];
export type SkillCategory = z.infer<typeof skillsListSchema>[number];
export type SkillItem = { id: string; category: string; name: string };

export type ArchitectureNode = {
  id: string;
  title: string;
  category: string;
  description: string;
  technology: string;
  url?: string;
  x: number;
  y: number;
};

export type ArchitectureEdge = {
  id: string;
  source: string;
  target: string;
  label: string;
  description: string;
};

export type ArchitectureDiagram = {
  nodes: ArchitectureNode[];
  edges: ArchitectureEdge[];
  fallback_image?: ImageAsset | null;
};

export type WalkthroughStep = {
  id: string;
  title: string;
  description: string;
  media_url?: string;
  video_url?: string;
};

export type Walkthrough = {
  steps: WalkthroughStep[];
  animation_preset?: "fade" | "slide" | "scale";
};

export type CaseStudySections = {
  overview: string | null;
  problem: string | null;
  whatIBuilt: string | null;
  architecture: string | null;
  result: string | null;
};

export type ProjectItem = {
  id: string;
  slug: string;
  title: string;
  category: string;
  short_description: string;
  outcome: string;
  role: string;
  timeline: string | null;
  status: "published" | "draft";
  featured: boolean;
  order: number;
  technologies: string[];
  github_url: string | null;
  live_demo_url: string | null;
  video_url: string | null;
  cover: ImageAsset | null;
  media: Array<{ id: string; url: string; width: number; height: number; caption: string | null; alt_text: string }>;
  architecture_diagram: ArchitectureDiagram | null;
  walkthrough: Walkthrough | null;
  sections: CaseStudySections;
  body: string;
};

export type SiteContent = {
  siteTitle: string;
  siteDescription: string;
  profile: ProfileData;
  experience: ExperienceItem[];
  skills: SkillItem[];
  skillCategories: SkillCategory[];
  education: EducationItem[];
  certifications: CertificationItem[];
  socialLinks: SocialLinkItem[];
  projects: ProjectItem[];
  resume: {
    headline: string;
    summary: string;
    section_order: string[];
    visible_sections: string[];
    download_source: "generated" | "uploaded";
    resumePdf: string | null;
  };
};

const CONTENT_DIR = resolve(process.cwd(), "content");

function readJsonValidated<T>(relativePath: string, schema: z.ZodType<T>): T {
  const fullPath = join(CONTENT_DIR, relativePath);
  if (!existsSync(fullPath)) {
    throw new Error(`Missing required content file: content/${relativePath}`);
  }
  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(readFileSync(fullPath, "utf8"));
  } catch (err) {
    throw new Error(`Invalid JSON in content/${relativePath}: ${(err as Error).message}`);
  }
  const result = schema.safeParse(parsedJson);
  if (!result.success) {
    const details = result.error.issues.map((issue) => `${issue.path.join(".") || "root"}: ${issue.message}`).join("; ");
    throw new Error(`Invalid content in content/${relativePath}: ${details}`);
  }
  return result.data;
}

function parseMarkdownSections(body: string): CaseStudySections {
  const normalized = body.replace(/\r\n/g, "\n").trim();
  if (!normalized) {
    return { overview: null, problem: null, whatIBuilt: null, architecture: null, result: null };
  }

  const lines = normalized.split("\n");
  const buckets: Record<string, string[]> = {};
  let currentKey = "overview";

  for (const line of lines) {
    const match = line.match(/^##\s+(.+?)\s*$/);
    if (match) {
      const heading = match[1].toLowerCase();
      if (heading.includes("overview")) currentKey = "overview";
      else if (heading.includes("problem")) currentKey = "problem";
      else if (heading.includes("what i built") || heading.includes("built") || heading.includes("approach")) currentKey = "whatIBuilt";
      else if (heading.includes("architecture")) currentKey = "architecture";
      else if (heading.includes("result") || heading.includes("learning") || heading.includes("outcome")) currentKey = "result";
      else currentKey = heading;
      buckets[currentKey] ??= [];
    } else {
      buckets[currentKey] ??= [];
      buckets[currentKey].push(line);
    }
  }

  const joinSection = (key: string) => {
    const text = (buckets[key] ?? []).join("\n").trim();
    return text || null;
  };

  return {
    overview: joinSection("overview"),
    problem: joinSection("problem"),
    whatIBuilt: joinSection("whatIBuilt"),
    architecture: joinSection("architecture"),
    result: joinSection("result"),
  };
}

export function getProfile(): ProfileData {
  const raw = readJsonValidated("profile.json", profileSchema);
  return {
    ...raw,
    socialLinks: raw.socialLinks.map((item, idx) => ({
      id: `${item.label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${idx}`,
      label: item.label,
      url: item.url,
    })),
    resume_url: "/resume/download",
  };
}

export function getExperience(): ExperienceItem[] {
  const items = readJsonValidated("experience.json", experienceListSchema);
  return [...items].sort((a, b) => b.start.localeCompare(a.start));
}

export function getEducation(): EducationItem[] {
  return readJsonValidated("education.json", educationListSchema);
}

export function getCertifications(): CertificationItem[] {
  return readJsonValidated("certifications.json", certificationListSchema);
}

export function getSkillCategories(): SkillCategory[] {
  return readJsonValidated("skills.json", skillsListSchema);
}

export function getSkills(): SkillItem[] {
  return getSkillCategories().flatMap((group) =>
    group.items.map((name, idx) => ({
      id: `${group.category}-${idx}-${name}`,
      category: group.category,
      name,
    })),
  );
}

export function getProjects(includeDrafts = false): ProjectItem[] {
  const projectsDir = join(CONTENT_DIR, "projects");
  if (!existsSync(projectsDir)) {
    throw new Error("Missing content/projects directory.");
  }

  const files = readdirSync(projectsDir).filter((file) => file.endsWith(".md"));
  const items: ProjectItem[] = [];

  for (const file of files) {
    const slug = file.replace(/\.md$/, "");
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
      throw new Error(`Invalid project filename "${file}": use lowercase letters, numbers, and hyphens.`);
    }

    const fullPath = join(projectsDir, file);
    const raw = readFileSync(fullPath, "utf8");
    const { data, content } = parseFrontmatter(raw);
    const parsed = projectFrontmatterSchema.safeParse(data);
    if (!parsed.success) {
      const details = parsed.error.issues.map((issue) => `${issue.path.join(".") || "frontmatter"}: ${issue.message}`).join("; ");
      throw new Error(`Invalid content in content/projects/${file}: ${details}`);
    }

    const fm = parsed.data;
    if (!includeDrafts && fm.status !== "published") continue;

    const sections = parseMarkdownSections(content);

    items.push({
      id: slug,
      slug,
      title: fm.title,
      category: fm.category,
      short_description: fm.outcome || fm.summary,
      outcome: fm.outcome,
      role: fm.role,
      timeline: fm.timeline ?? null,
      status: fm.status,
      featured: fm.featured,
      order: fm.order,
      technologies: fm.tech,
      github_url: fm.links.source ?? null,
      live_demo_url: fm.links.live ?? null,
      video_url: fm.links.video ?? null,
      cover: fm.cover ?? null,
      media: fm.gallery.map((item, idx) => ({
        id: `${slug}-media-${idx}`,
        url: item.src,
        width: item.width,
        height: item.height,
        caption: item.caption ?? null,
        alt_text: item.alt,
      })),
      architecture_diagram: fm.architecture
        ? {
            nodes: fm.architecture.nodes,
            edges: fm.architecture.edges,
            fallback_image: fm.architecture.fallbackImage ?? null,
          }
        : null,
      walkthrough:
        fm.walkthrough && fm.walkthrough.enabled && fm.walkthrough.steps.length
          ? {
              steps: fm.walkthrough.steps,
              animation_preset: fm.walkthrough.animationPreset,
            }
          : null,
      sections,
      body: content,
    });
  }

  return items.sort((a, b) => {
    if (a.featured !== b.featured) return Number(b.featured) - Number(a.featured);
    if (a.order !== b.order) return a.order - b.order;
    return a.title.localeCompare(b.title);
  });
}

export function getFeaturedProjects(limit = 4): ProjectItem[] {
  const all = getProjects();
  const featured = all.filter((p) => p.featured);
  return (featured.length ? featured : all).slice(0, limit);
}

export function getProject(slug: string): ProjectItem | null {
  return getProjects().find((project) => project.slug === slug) ?? null;
}

export function getSiteContent(): SiteContent {
  const profile = getProfile();
  const experience = getExperience();
  const education = getEducation();
  const certifications = getCertifications();
  const skillCategories = getSkillCategories();
  const skills = getSkills();
  const projects = getProjects();

  return {
    siteTitle: profile.siteTitle,
    siteDescription: profile.siteDescription,
    profile,
    experience,
    skills,
    skillCategories,
    education,
    certifications,
    socialLinks: profile.socialLinks,
    projects,
    resume: {
      headline: profile.headline,
      summary: profile.resumeSummary || profile.shortBio,
      section_order: profile.resumeSectionOrder,
      visible_sections: profile.resumeVisibleSections,
      download_source: profile.resumePdf ? "uploaded" : "generated",
      resumePdf: profile.resumePdf ?? null,
    },
  };
}
