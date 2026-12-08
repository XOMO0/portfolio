import { z } from "zod";
import { getVideoEmbedUrl } from "./video";

const architectureNodeSchema = z.object({
  id: z.string().uuid(),
  title: z.string().trim().min(1).max(80),
  category: z.enum(["frontend", "api", "backend", "database", "model", "external", "infrastructure"]),
  description: z.string().max(700),
  technology: z.string().max(120),
  url: z.union([z.literal(""), z.string().url().refine((value) => value.startsWith("https://"))]).optional(),
  x: z.number().int().min(0).max(850),
  y: z.number().int().min(0).max(470),
});

const architectureEdgeSchema = z.object({
  id: z.string().uuid(), source: z.string().uuid(), target: z.string().uuid(),
  label: z.string().max(80), description: z.string().max(500),
});

const walkthroughStepSchema = z.object({
  id: z.string().uuid(), title: z.string().trim().min(1).max(100),
  description: z.string().trim().min(1).max(700),
  media_url: z.string().max(500).optional(), video_url: z.string().max(500).optional(),
});

export type ProjectFeaturePayload = {
  nodes: z.infer<typeof architectureNodeSchema>[];
  edges: z.infer<typeof architectureEdgeSchema>[];
  steps: z.infer<typeof walkthroughStepSchema>[];
  animationPreset: "fade" | "slide" | "scale";
};

const resumeCustomSectionSchema = z.object({
  id: z.string().uuid(), title: z.string().trim().min(1).max(80),
  content: z.string().max(2500), visible: z.boolean(), sort_order: z.number().int().min(0).max(99),
});

export function parseResumeCustomSections(raw: string) {
  try {
    const sections = z.array(resumeCustomSectionSchema).max(12).parse(JSON.parse(raw));
    if (new Set(sections.map((section) => section.id)).size !== sections.length) return null;
    return sections;
  } catch {
    return null;
  }
}

export function parseProjectFeaturePayload(raw: { nodes: string; edges: string; steps: string; animationPreset: string }): ProjectFeaturePayload | null {
  try {
    const nodes = z.array(architectureNodeSchema).max(50).parse(JSON.parse(raw.nodes));
    const edges = z.array(architectureEdgeSchema).max(100).parse(JSON.parse(raw.edges));
    const steps = z.array(walkthroughStepSchema).max(30).parse(JSON.parse(raw.steps));
    const animationPreset = z.enum(["fade", "slide", "scale"]).parse(raw.animationPreset || "fade");
    const nodeIds = new Set(nodes.map((node) => node.id));
    if (nodeIds.size !== nodes.length || new Set(edges.map((edge) => edge.id)).size !== edges.length) return null;
    if (edges.some((edge) => !nodeIds.has(edge.source) || !nodeIds.has(edge.target) || edge.source === edge.target)) return null;
    if (steps.some((step) => step.video_url && !getVideoEmbedUrl(step.video_url))) return null;
    return { nodes, edges, steps, animationPreset };
  } catch {
    return null;
  }
}
