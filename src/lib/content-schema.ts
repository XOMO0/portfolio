import { z } from "zod";
import { getVideoEmbedUrl } from "@/lib/video";

const httpsUrl = z.string().url().refine((value) => value.startsWith("https://"), "Must be an https:// URL.");

const localAssetPath = z
  .string()
  .trim()
  .min(1)
  .refine((val) => val.startsWith("/") && !val.startsWith("//") && !val.includes(".."), "Asset path must start with '/'.");

export const imageAssetSchema = z.object({
  src: localAssetPath,
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  alt: z.string().trim().min(1).max(240),
  caption: z.string().trim().max(240).optional(),
});

export const profileSchema = z.object({
  name: z.string().trim().min(2).max(120),
  headline: z.string().trim().min(2).max(160),
  shortBio: z.string().trim().min(10).max(500),
  about: z.string().trim().max(4000).default(""),
  location: z.string().trim().max(160),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().max(40).nullable().optional(),
  availability: z.string().trim().max(120).nullable().optional(),
  photo: imageAssetSchema.nullable().optional(),
  socialLinks: z
    .array(
      z.object({
        label: z.string().trim().min(1).max(60),
        url: httpsUrl,
      }),
    )
    .default([]),
  resumePdf: localAssetPath.nullable().optional(),
  resumeSummary: z.string().trim().max(3000).default(""),
  resumeSectionOrder: z
    .array(z.enum(["experience", "education", "skills", "projects", "certifications"]))
    .default(["experience", "education", "skills", "projects", "certifications"]),
  resumeVisibleSections: z
    .array(z.enum(["experience", "education", "skills", "projects", "certifications"]))
    .default(["experience", "education", "skills", "projects"]),
  siteTitle: z.string().trim().min(2).max(120),
  siteDescription: z.string().trim().max(300),
});

const documentLinkSchema = z.object({
  title: z.string().trim().min(2).max(140),
  kind: z.string().trim().min(2).max(60).default("Certificate"),
  file: localAssetPath,
  previewImage: localAssetPath.nullable().optional(),
});

export const experienceItemSchema = z.object({
  id: z.string().trim().min(1).max(80),
  role: z.string().trim().min(2).max(140),
  company: z.string().trim().min(2).max(180),
  type: z.enum(["Internship", "Full-time", "Part-time", "Contract"]),
  start: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD date format."),
  end: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD date format."),
  location: z.string().trim().max(120).nullable().optional(),
  description: z.string().trim().max(1000).nullable().optional(),
  bullets: z.array(z.string().trim().min(1).max(500)).min(1).max(8),
  tech: z.array(z.string().trim().min(1).max(60)).default([]),
  logo: imageAssetSchema.nullable().optional(),
  countryFlag: imageAssetSchema.nullable().optional(),
  documents: z.array(documentLinkSchema).default([]),
});

export const experienceListSchema = z.array(experienceItemSchema);

export const educationItemSchema = z.object({
  id: z.string().trim().min(1).max(80),
  degree: z.string().trim().min(2).max(160),
  specialization: z.string().trim().max(120).nullable().optional(),
  institution: z.string().trim().min(2).max(200),
  startYear: z.number().int().min(1950).max(2100).nullable().optional(),
  endYear: z.number().int().min(1950).max(2100).nullable().optional(),
  grade: z.string().trim().max(80).nullable().optional(),
  highlights: z.string().trim().max(1000).nullable().optional(),
  certificate: localAssetPath.nullable().optional(),
  previewImage: localAssetPath.nullable().optional(),
  logo: imageAssetSchema.nullable().optional(),
  countryFlag: imageAssetSchema.nullable().optional(),
});

export const educationListSchema = z.array(educationItemSchema);

export const certificationItemSchema = z.object({
  id: z.string().trim().min(1).max(80),
  title: z.string().trim().min(2).max(180),
  issuer: z.string().trim().min(2).max(180),
  kind: z.string().trim().max(60).nullable().optional(),
  location: z.string().trim().max(120).nullable().optional(),
  countryFlag: imageAssetSchema.nullable().optional(),
  year: z.union([z.number().int().min(1950).max(2100), z.string().trim().min(4).max(20)]),
  link: httpsUrl.nullable().optional(),
  certificate: localAssetPath.nullable().optional(),
  previewImage: localAssetPath.nullable().optional(),
});

export const certificationListSchema = z.array(certificationItemSchema);

export const skillCategorySchema = z.object({
  category: z.string().trim().min(2).max(80),
  items: z.array(z.string().trim().min(1).max(80)).min(1),
});

export const skillsListSchema = z.array(skillCategorySchema);

const architectureNodeSchema = z.object({
  id: z.string().trim().min(1).max(80),
  title: z.string().trim().min(1).max(80),
  category: z.enum(["frontend", "api", "backend", "database", "model", "external", "infrastructure"]),
  description: z.string().max(700),
  technology: z.string().max(120),
  url: httpsUrl.optional(),
  x: z.number().int().min(0).max(850),
  y: z.number().int().min(0).max(470),
});

const architectureEdgeSchema = z.object({
  id: z.string().trim().min(1).max(80),
  source: z.string().trim().min(1).max(80),
  target: z.string().trim().min(1).max(80),
  label: z.string().max(80),
  description: z.string().max(500),
});

const architectureSchema = z
  .object({
    nodes: z.array(architectureNodeSchema).max(50).default([]),
    edges: z.array(architectureEdgeSchema).max(100).default([]),
    fallbackImage: imageAssetSchema.nullable().optional(),
  })
  .superRefine((val, ctx) => {
    const nodeIds = new Set(val.nodes.map((n) => n.id));
    if (nodeIds.size !== val.nodes.length) {
      ctx.addIssue({ code: "custom", message: "Architecture nodes must have unique IDs." });
    }
    const edgeIds = new Set(val.edges.map((e) => e.id));
    if (edgeIds.size !== val.edges.length) {
      ctx.addIssue({ code: "custom", message: "Architecture edges must have unique IDs." });
    }
    for (const edge of val.edges) {
      if (!nodeIds.has(edge.source) || !nodeIds.has(edge.target) || edge.source === edge.target) {
        ctx.addIssue({ code: "custom", message: `Invalid architecture edge ${edge.id}: dangling or self-loop.` });
      }
    }
  });

const walkthroughStepSchema = z.object({
  id: z.string().trim().min(1).max(80),
  title: z.string().trim().min(1).max(100),
  description: z.string().trim().min(1).max(700),
  media_url: localAssetPath.optional(),
  video_url: z
    .string()
    .refine((v) => Boolean(getVideoEmbedUrl(v)), "Walkthrough video_url must be a valid YouTube or Vimeo HTTPS URL.")
    .optional(),
});

const walkthroughSchema = z.object({
  enabled: z.boolean().default(true),
  animationPreset: z.enum(["fade", "slide", "scale"]).default("fade"),
  steps: z.array(walkthroughStepSchema).max(30).default([]),
});

export const projectFrontmatterSchema = z.object({
  title: z.string().trim().min(2).max(120),
  category: z.string().trim().min(2).max(80),
  summary: z.string().trim().min(10).max(300),
  outcome: z.string().trim().min(10).max(300),
  role: z.string().trim().min(2).max(180),
  status: z.enum(["published", "draft"]).default("published"),
  featured: z.boolean().default(false),
  order: z.number().int().min(0).max(9999).default(0),
  timeline: z.string().trim().max(80).nullable().optional(),
  tech: z.array(z.string().trim().min(1).max(60)).min(1),
  links: z
    .object({
      live: httpsUrl.nullable().optional(),
      source: httpsUrl.nullable().optional(),
      video: z
        .string()
        .refine((v) => Boolean(getVideoEmbedUrl(v)), "Project video link must be a valid YouTube or Vimeo HTTPS URL.")
        .nullable()
        .optional(),
    })
    .default({}),
  cover: imageAssetSchema.nullable().optional(),
  gallery: z.array(imageAssetSchema).default([]),
  architecture: architectureSchema.nullable().optional(),
  walkthrough: walkthroughSchema.nullable().optional(),
});

